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
} from '../vec/prefixed'
import type { Key, Point, Points, Ref, RefPair, Refs } from './ref-types'

export function distance(p: Point, q: Point): number {
  const d = vecSub(p, q)
  return Math.hypot(d.x, d.y)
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
    return area2 > 1e-7 * Math.hypot(d1.x, d1.y) * Math.hypot(d2.x, d2.y)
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

type AffineMoments = Readonly<{
  sXX: number
  sYY: number
  sXY: number
  sXU: number
  sYU: number
  sXV: number
  sYV: number
}>

/** Compute an affine transform matrix using centroid-centered least squares. */
export function computeAffineMatrix(ps: Points, qs: Points): DOMMatrixReadOnly {
  const op = centroid(ps)
  const oq = centroid(qs)
  const m: AffineMoments = computeAffineMoments(ps, qs, op, oq)
  const det = m.sXX * m.sYY - m.sXY * m.sXY
  const d = vecSub(oq, op)
  return Math.abs(det) <= 1e-12 * m.sXX * m.sYY
    ? new DOMMatrixReadOnly().translate(d.x, d.y)
    : buildAffineMatrix(op, oq, m, det)
}

function computeAffineMoments(
  ps: Points,
  qs: Points,
  op: Point,
  oq: Point
): AffineMoments {
  return ps.reduce(
    (acc, p, i) => {
      const d = vecSub(p, op)
      const u = vecSub(qs[i], oq)
      return {
        sXX: acc.sXX + d.x * d.x,
        sYY: acc.sYY + d.y * d.y,
        sXY: acc.sXY + d.x * d.y,
        sXU: acc.sXU + d.x * u.x,
        sYU: acc.sYU + d.y * u.x,
        sXV: acc.sXV + d.x * u.y,
        sYV: acc.sYV + d.y * u.y,
      }
    },
    { sXX: 0, sYY: 0, sXY: 0, sXU: 0, sYU: 0, sXV: 0, sYV: 0 }
  )
}

function buildAffineMatrix(
  op: Point,
  oq: Point,
  m: AffineMoments,
  det: number
): DOMMatrixReadOnly {
  const invDet = 1 / det
  const a = (m.sYY * m.sXU - m.sXY * m.sYU) * invDet
  const c = (m.sXX * m.sYU - m.sXY * m.sXU) * invDet
  const b = (m.sYY * m.sXV - m.sXY * m.sYV) * invDet
  const d = (m.sXX * m.sYV - m.sXY * m.sXV) * invDet
  const e = oq.x - a * op.x - c * op.y
  const f = oq.y - b * op.x - d * op.y
  return new DOMMatrixReadOnly([a, b, c, d, e, f])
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
  return lenSq < 1e-12
    ? { ...q0 }
    : makeSimilarityMatrix(p0, q0, q1, d, lenSq).transformPoint(o)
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
  const e = q0.x - a * p0.x + b * p0.y
  const f = q0.y - b * p0.x - a * p0.y
  return new DOMMatrixReadOnly([a, b, -b, a, e, f])
}
