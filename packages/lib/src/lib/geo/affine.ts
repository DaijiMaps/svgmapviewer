// --- Math helpers for estimate ---

import {
  vecAdd,
  vecDiv,
  vecCross,
  vecSq,
  vecSub,
  vecZero,
  type VecVec,
  vecDot,
  vecApply,
  vecHypot,
  vecVec,
  vecTransform,
} from '../vec/prefixed'
import type { Key, Point, Points, Ref, RefPair, Refs } from './ref-types'

const COLLINEAR_AREA_EPS = 1e-7
const SINGULAR_DET_EPS = 1e-12
const MIN_VEC_LEN_SQ = 1e-16

export function distance(p: Point, q: Point): number {
  return vecHypot(vecSub(p, q))
}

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

function centroid(points: Points): Point {
  const s = points.reduce((acc, p) => vecAdd(acc, p), vecZero)
  return vecDiv(s, points.length)
}

/** Compute an affine transform matrix using centroid-centered least squares,
 *  falling back to a least-squares similarity transform if points are collinear. */
export function computeAffineMatrix(ps: Points, qs: Points): DOMMatrixReadOnly {
  const op = centroid(ps)
  const oq = centroid(qs)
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
  if (denom <= SINGULAR_DET_EPS) {
    const d = vecSub(oq, op)
    return new DOMMatrixReadOnly().translate(d.x, d.y)
  }
  const a = (m.sXU + m.sYV) / denom
  const b = (m.sXV - m.sYU) / denom
  return anchoredMatrix(a, b, -b, a, op, oq)
}

function buildAffineMatrix(
  op: Point,
  oq: Point,
  m: AffineMoments,
  det: number
): DOMMatrixReadOnly {
  const [a, c] = solve2x2(m.sXX, m.sXY, m.sXY, m.sYY, m.sXU, m.sYU, det)
  const [b, d] = solve2x2(m.sXX, m.sXY, m.sXY, m.sYY, m.sXV, m.sYV, det)
  return anchoredMatrix(a, b, c, d, op, oq)
}

/** Similarity transform determined by two point pairs. */
export function similarityTransform(
  o: Point,
  p0: Point,
  p1: Point,
  q0: Point,
  q1: Point
): Point {
  const d = vecSub(p1, p0)
  const lenSq = vecSq(d)
  return lenSq < MIN_VEC_LEN_SQ
    ? { ...q0 }
    : vecTransform(o, makeSimilarityMatrix(p0, q0, q1, d, lenSq))
}

function makeSimilarityMatrix(
  p0: Point,
  q0: Point,
  q1: Point,
  d: VecVec,
  lenSq: number
): DOMMatrixReadOnly {
  const u = vecSub(q1, q0)
  const a = vecDot(d, u) / lenSq
  const b = vecCross(d, u) / lenSq
  return anchoredMatrix(a, b, -b, a, p0, q0)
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
  const offset = vecSub(q0, vecApply(a, b, c, d, p0))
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

/**
 * Solve the 2x2 linear system:
 *   a * x + b * y = rx
 *   c * x + d * y = ry
 */
function solve2x2(
  a: number,
  b: number,
  c: number,
  d: number,
  rx: number,
  ry: number,
  det: number
): readonly [number, number] {
  const invDet = 1 / det
  return [(d * rx - b * ry) * invDet, (a * ry - c * rx) * invDet]
}

/** zip */
function zip2<A, B>(
  a: readonly A[],
  b: readonly B[]
): readonly (readonly [A, B])[] {
  const minLength = Math.min(a.length, b.length)
  return Array.from({ length: minLength }, (_, i) => [a[i], b[i]])
}
