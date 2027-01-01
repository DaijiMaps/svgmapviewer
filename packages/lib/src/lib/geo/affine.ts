// --- Math helpers for estimate ---

import type { Key, Point, Points, Ref, RefPair, Refs } from './estimate-types'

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
  const f = (found: Readonly<RefPair | null>, r1: Ref, i: number) =>
    found !== null
      ? found
      : findPartner(others.slice(i + 1), r1, isNonCollinear)
  return others.reduce<RefPair | null>(f, null)
}

function makeIsNonCollinear(origin: Ref, key: Key) {
  return function (r1: Ref, r2: Ref): boolean {
    const d1 = vecSub(r1[key], origin[key])
    const d2 = vecSub(r2[key], origin[key])
    const area2 = Math.abs(vecCross(d1, d2))
    const lim = COLLINEAR_AREA_EPS * vecHypot(d1) * vecHypot(d2)
    return area2 > lim
  }
}

function findPartner(
  rest: Refs,
  r1: Ref,
  isNonCollinear: (r1: Ref, r2: Ref) => boolean
): RefPair | null {
  const r2 = rest.find((c) => isNonCollinear(r1, c))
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
  const det = vecCross(vecVec(m.xx, m.xy), vecVec(m.xy, m.yy))
  const lim = SINGULAR_DET_EPS * m.xx * m.yy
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
  const denom = m.xx + m.yy
  const d = vecSub(oq, op)
  return denom <= SINGULAR_DET_EPS
    ? new DOMMatrixReadOnly().translate(d.x, d.y)
    : anchoredMatrix(
        (m.xu + m.yv) / denom,
        (m.xv - m.yu) / denom,
        -(m.xv - m.yu) / denom,
        (m.xu + m.yv) / denom,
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
  const u = vecVec(m.xu, m.yu)
  const v = vecVec(m.xv, m.yv)
  const ac = vecSolve(u, m.xx, m.xy, m.xy, m.yy, det)
  const bd = vecSolve(v, m.xx, m.xy, m.xy, m.yy, det)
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
  xx: number
  yy: number
  xy: number
  xu: number
  yu: number
  xv: number
  yv: number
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

function pointPairMoments(
  { x, y }: Point,
  { x: u, y: v }: Point
): AffineMoments {
  return {
    xx: x * x,
    yy: y * y,
    xy: x * y,
    xu: x * u,
    yu: y * u,
    xv: x * v,
    yv: y * v,
  }
}

function addMoments(a: AffineMoments, b: AffineMoments): AffineMoments {
  return {
    xx: a.xx + b.xx,
    yy: a.yy + b.yy,
    xy: a.xy + b.xy,
    xu: a.xu + b.xu,
    yu: a.yu + b.yu,
    xv: a.xv + b.xv,
    yv: a.yv + b.yv,
  }
}

const zeroMoments: AffineMoments = {
  xx: 0,
  yy: 0,
  xy: 0,
  xu: 0,
  yu: 0,
  xv: 0,
  yv: 0,
}
