// --- Math helpers for estimate ---

import { fail, zip2 } from '../utils'
import {
  vecCross,
  vecSub,
  vecApply,
  vecHypot,
  vecVec,
  vecSolve,
  vecCentroid,
} from '../vec/prefixed'
import type { Key, Point, Points, Ref, RefPair, Refs } from './estimate-types'

const COLLINEAR_AREA_EPS = 1e-7
const SINGULAR_DET_EPS = 1e-12

/** Find two nearby points that are not collinear with the origin. */
export function findNonCollinearNeighbors(
  origin: Ref,
  candidates: Refs,
  key: Key
): RefPair | null {
  const others = candidates.filter((c) => c !== origin)
  const isNonCollinear = makeIsNonCollinear(origin, key)
  return others.reduce<RefPair | null>(
    (found, r1, i) =>
      found !== null ? found : findPartner(others, i, r1, isNonCollinear),
    null
  )
}

const makeIsNonCollinear =
  (origin: Ref, key: Key) =>
  (r1: Ref, r2: Ref): boolean => {
    const d1 = vecSub(r1[key], origin[key])
    const d2 = vecSub(r2[key], origin[key])
    const area2 = Math.abs(vecCross(d1, d2))
    const lim = COLLINEAR_AREA_EPS * vecHypot(d1) * vecHypot(d2)
    return area2 > lim
  }

function findPartner(
  others: Refs,
  i: number,
  r1: Ref,
  isNonCollinear: (r1: Ref, r2: Ref) => boolean
): RefPair | null {
  const r2 = others.slice(i + 1).find((c) => isNonCollinear(r1, c))
  return r2 !== undefined ? [r1, r2] : null
}

/** Compute an affine transform matrix using centroid-centered least squares,
 *  falling back to a least-squares similarity transform if points are collinear. */
export function computeAffineMatrix(ps: Points, qs: Points): DOMMatrixReadOnly {
  return ps.length === 0 || qs.length === 0
    ? fail('At least 1 length arrays are required.')
    : ps.length !== qs.length
      ? fail('Lengths of two arrays mismatch.')
      : computeAffineMatrix1(ps, qs)
}

function computeAffineMatrix1(ps: Points, qs: Points): DOMMatrixReadOnly {
  const op = vecCentroid(ps)
  const oq = vecCentroid(qs)
  const m = computeAffineMoments(ps, qs, op, oq)
  const det = vecCross(vecVec(m.sXX, m.sXY), vecVec(m.sXY, m.sYY))
  const lim = SINGULAR_DET_EPS * m.sXX * m.sYY

  return Math.abs(det) <= lim
    ? buildCollinearSimilarityMatrix(op, oq, m)
    : buildAffineMatrix(op, oq, m, det)
}

/** Least-squares 2D similarity transform using already-computed affine moments. */
function buildCollinearSimilarityMatrix(
  op: Point,
  oq: Point,
  m: AffineMoments
): DOMMatrixReadOnly {
  const denom = m.sXX + m.sYY
  const d = vecSub(oq, op)
  return denom <= SINGULAR_DET_EPS
    ? new DOMMatrixReadOnly().translate(d.x, d.y)
    : anchoredMatrix(
        (m.sXU + m.sYV) / denom,
        (m.sXV - m.sYU) / denom,
        -(m.sXV - m.sYU) / denom,
        (m.sXU + m.sYV) / denom,
        op,
        oq
      )
}

function buildAffineMatrix(
  op: Point,
  oq: Point,
  m: AffineMoments,
  det: number
): DOMMatrixReadOnly {
  const u = vecVec(m.sXU, m.sYU)
  const v = vecVec(m.sXV, m.sYV)
  const ac = vecSolve(u, m.sXX, m.sXY, m.sXY, m.sYY, det)
  const bd = vecSolve(v, m.sXX, m.sXY, m.sXY, m.sYY, det)
  return anchoredMatrix(ac.x, bd.x, ac.y, bd.y, op, oq)
}

/** Build a DOMMatrix from its 2x2 linear part [a, b, c, d] and an anchor pair (p0 -> q0). */
function anchoredMatrix(
  a: number,
  b: number,
  c: number,
  d: number,
  p0: Point,
  q0: Point
): DOMMatrixReadOnly {
  const offset = vecSub(q0, vecApply(p0, a, b, c, d))
  return new DOMMatrixReadOnly([a, b, c, d, offset.x, offset.y])
}

/** Affine moments */

type AffineMoments = Readonly<{
  sXX: number
  sYY: number
  sXY: number
  sXU: number
  sYU: number
  sXV: number
  sYV: number
}>

function computeAffineMoments(
  ps: Points,
  qs: Points,
  op: Point,
  oq: Point
): AffineMoments {
  const f = makeAccumulatePointPair(op, oq)
  return zip2(ps, qs).reduce(f, zeroMoments)
}

function makeAccumulatePointPair(op: Point, oq: Point) {
  return function (
    acc: AffineMoments,
    [p, q]: readonly [Point, Point]
  ): AffineMoments {
    const dp = vecSub(p, op)
    const dq = vecSub(q, oq)
    return addMoments(acc, pointPairMoments(dp, dq))
  }
}

function pointPairMoments(d: Point, u: Point): AffineMoments {
  return {
    sXX: d.x * d.x,
    sYY: d.y * d.y,
    sXY: d.x * d.y,
    sXU: d.x * u.x,
    sYU: d.y * u.x,
    sXV: d.x * u.y,
    sYV: d.y * u.y,
  }
}

function addMoments(a: AffineMoments, b: AffineMoments): AffineMoments {
  return {
    sXX: a.sXX + b.sXX,
    sYY: a.sYY + b.sYY,
    sXY: a.sXY + b.sXY,
    sXU: a.sXU + b.sXU,
    sYU: a.sYU + b.sYU,
    sXV: a.sXV + b.sXV,
    sYV: a.sYV + b.sYV,
  }
}

const zeroMoments: AffineMoments = {
  sXX: 0,
  sYY: 0,
  sXY: 0,
  sXU: 0,
  sYU: 0,
  sXV: 0,
  sYV: 0,
}
