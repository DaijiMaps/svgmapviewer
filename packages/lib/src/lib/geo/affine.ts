// --- Math helpers for estimate ---

import type { Key, Point, Points, Ref, RefPair, Refs } from './ref-types'

export function distance(p: Point, q: Point): number {
  return Math.hypot(p.x - q.x, p.y - q.y)
}

const makeIsNonCollinear =
  (origin: Ref, key: Key) =>
  (r1: Ref, r2: Ref): boolean => {
    const o = origin[key]
    const p = r1[key]
    const q = r2[key]
    const dx1 = p.x - o.x
    const dy1 = p.y - o.y
    const dx2 = q.x - o.x
    const dy2 = q.y - o.y
    const area2 = Math.abs(dx1 * dy2 - dy1 * dx2)
    return area2 > 1e-7 * Math.hypot(dx1, dy1) * Math.hypot(dx2, dy2)
  }

/** Find two nearby points that are not collinear with the origin. */
export function findNonCollinearNeighbors(
  origin: Ref,
  candidates: Refs,
  key: Key
): RefPair | null {
  const others = candidates.filter((c) => c !== origin)
  const f = makeIsNonCollinear(origin, key)
  return others.reduce<RefPair | null>(
    (found, r1, i) => (found !== null ? found : findPartner(others, i, r1, f)),
    null
  )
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
  const { sx, sy } = points.reduce(
    (acc, p) => ({ sx: acc.sx + p.x, sy: acc.sy + p.y }),
    { sx: 0, sy: 0 }
  )
  return { x: sx / points.length, y: sy / points.length }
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

function computeAffineMoments(
  p: Points,
  q: Points,
  op: Point,
  oq: Point
): AffineMoments {
  return p.reduce(
    (acc, p, i) => {
      const dx = p.x - op.x
      const dy = p.y - op.y
      const du = q[i].x - oq.x
      const dv = q[i].y - oq.y
      return {
        sXX: acc.sXX + dx * dx,
        sYY: acc.sYY + dy * dy,
        sXY: acc.sXY + dx * dy,
        sXU: acc.sXU + dx * du,
        sYU: acc.sYU + dy * du,
        sXV: acc.sXV + dx * dv,
        sYV: acc.sYV + dy * dv,
      }
    },
    { sXX: 0, sYY: 0, sXY: 0, sXU: 0, sYU: 0, sXV: 0, sYV: 0 }
  )
}

/** Compute an affine transform matrix using centroid-centered least squares. */
export function computeAffineMatrix(p: Points, q: Points): DOMMatrixReadOnly {
  const op = centroid(p)
  const oq = centroid(q)
  const m: AffineMoments = computeAffineMoments(p, q, op, oq)
  const det = m.sXX * m.sYY - m.sXY * m.sXY
  return Math.abs(det) <= 1e-12 * m.sXX * m.sYY
    ? new DOMMatrixReadOnly().translate(oq.x - op.x, oq.y - op.y)
    : buildAffineMatrix(op, oq, m, det)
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
  const dx = p1.x - p0.x
  const dy = p1.y - p0.y
  const lenSq = dx * dx + dy * dy
  return lenSq < 1e-12
    ? { ...q0 }
    : makeSimilarityMatrix(p0, q0, q1, dx, dy, lenSq).transformPoint(o)
}

function makeSimilarityMatrix(
  p0: Point,
  q0: Point,
  q1: Point,
  dx: number,
  dy: number,
  lenSq: number
): DOMMatrixReadOnly {
  const du = q1.x - q0.x
  const dv = q1.y - q0.y
  const a = (dx * du + dy * dv) / lenSq
  const b = (dx * dv - dy * du) / lenSq
  const e = q0.x - a * p0.x + b * p0.y
  const f = q0.y - b * p0.x - a * p0.y
  return new DOMMatrixReadOnly([a, b, -b, a, e, f])
}
