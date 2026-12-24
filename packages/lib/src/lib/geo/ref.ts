import type { Ctx, Key, Point, Points, Ref, RefPair, Refs } from './ref-types'

function fail(message: string): never {
  // eslint-disable-next-line functional/no-throw-statements
  throw new Error(message)
}

/**
 * Create a transformation context from a list of reference points.
 * @param refs Array of reference points (3 or more recommended).
 * @param power Distance decay exponent (default 2; higher values give more weight to nearby reference points).
 */
export function makeRefContext(refs: Refs, power = 2): Ctx {
  return refs.length === 0
    ? fail('At least 1 reference point is required.')
    : { power, refs }
}

/**
 * Estimate SVG coordinates from geographic coordinates.
 */
export function estimateSvgFromGeo(ctx: Ctx, geo: Point): Point {
  return interpolate(ctx, geo, 'geo', 'svg')
}

/**
 * Estimate geographic coordinates from SVG coordinates.
 */
export function estimateGeoFromSvg(ctx: Ctx, svg: Point): Point {
  return interpolate(ctx, svg, 'svg', 'geo')
}

/**
 * Local affine interpolation using IDW (Inverse Distance Weighting).
 */
function interpolate(
  { refs, power }: Ctx,
  target: Point,
  fromKey: Key,
  toKey: Key
): Point {
  // Single reference point: translation only
  return refs.length === 1
    ? new DOMMatrixReadOnly()
        .translate(
          refs[0][toKey].x - refs[0][fromKey].x,
          refs[0][toKey].y - refs[0][fromKey].y
        )
        .transformPoint(target)
    : // Two reference points: similarity transform (rotation, uniform scale, translation)
      refs.length === 2
      ? similarityTransform(
          target,
          refs[0][fromKey],
          refs[1][fromKey],
          refs[0][toKey],
          refs[1][toKey]
        )
      : interpolateMany(refs, power, target, fromKey, toKey)
}

function interpolateMany(
  refs: Refs,
  power: number,
  target: Point,
  fromKey: Key,
  toKey: Key
): Point {
  // If the target nearly coincides with a reference point, return its mapped coordinates directly
  const exact = refs.find((ref) => distance(target, ref[fromKey]) < 1e-9)
  return exact !== undefined
    ? { ...exact[toKey] }
    : weightedLocalAffine(refs, power, target, fromKey, toKey)
}

function weightedLocalAffine(
  refs: Refs,
  power: number,
  target: Point,
  fromKey: Key,
  toKey: Key
): Point {
  // Sort reference points by distance to the target (nearest first)
  const sorted = refs.toSorted(
    (a, b) => distance(target, a[fromKey]) - distance(target, b[fromKey])
  )

  // Compute global affine transform (least squares) as a fallback
  const globalMatrix = computeAffineMatrix(
    refs.map((r) => r[fromKey]),
    refs.map((r) => r[toKey])
  )

  // Compute the weighted average of local affine transforms built from each point and 2 non-collinear neighbors
  const { estX, estY, weightSum } = sorted.reduce(
    (acc, p0) => {
      const d = distance(target, p0[fromKey])
      const weight = 1 / Math.pow(d, power)
      const neighbors = findNonCollinearNeighbors(p0, sorted, fromKey)
      const localMatrix =
        neighbors !== null
          ? computeAffineMatrix(
              [p0[fromKey], neighbors[0][fromKey], neighbors[1][fromKey]],
              [p0[toKey], neighbors[0][toKey], neighbors[1][toKey]]
            )
          : globalMatrix
      const localEst = localMatrix.transformPoint(target)
      return {
        estX: acc.estX + localEst.x * weight,
        estY: acc.estY + localEst.y * weight,
        weightSum: acc.weightSum + weight,
      }
    },
    { estX: 0, estY: 0, weightSum: 0 }
  )

  return {
    x: estX / weightSum,
    y: estY / weightSum,
  }
}

// --- Math helpers ---

function distance(p1: Point, p2: Point): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y)
}

/** Find two nearby points that are not collinear with the origin. */
function findNonCollinearNeighbors(
  origin: Ref,
  candidates: Refs,
  key: Key
): RefPair | null {
  const others = candidates.filter((c) => c !== origin)
  const p0 = origin[key]

  const isNonCollinear = (r1: Ref, r2: Ref): boolean => {
    const dx1 = r1[key].x - p0.x
    const dy1 = r1[key].y - p0.y
    const dx2 = r2[key].x - p0.x
    const dy2 = r2[key].y - p0.y
    const area2 = Math.abs(dx1 * dy2 - dy1 * dx2)
    return area2 > 1e-7 * Math.hypot(dx1, dy1) * Math.hypot(dx2, dy2)
  }

  return others.reduce<RefPair | null>(
    (found, r1, i) =>
      found !== null ? found : findPartner(others, i, r1, isNonCollinear),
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

type A = Readonly<{
  sXX: number
  sYY: number
  sXY: number
  sXU: number
  sYU: number
  sXV: number
  sYV: number
}>

/** Compute an affine transform matrix using centroid-centered least squares. */
function computeAffineMatrix(src: Points, dst: Points): DOMMatrixReadOnly {
  const srcCenter = centroid(src)
  const dstCenter = centroid(dst)

  const aa: A = src.reduce(
    (acc, p, i) => {
      const dx = p.x - srcCenter.x
      const dy = p.y - srcCenter.y
      const du = dst[i].x - dstCenter.x
      const dv = dst[i].y - dstCenter.y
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

  const det = aa.sXX * aa.sYY - aa.sXY * aa.sXY
  return Math.abs(det) <= 1e-12 * aa.sXX * aa.sYY
    ? new DOMMatrixReadOnly().translate(
        dstCenter.x - srcCenter.x,
        dstCenter.y - srcCenter.y
      )
    : buildAffineMatrix(srcCenter, dstCenter, aa, det)
}

function buildAffineMatrix(
  srcCenter: Point,
  dstCenter: Point,
  aa: A,
  det: number
): DOMMatrixReadOnly {
  const invDet = 1 / det
  const a = (aa.sYY * aa.sXU - aa.sXY * aa.sYU) * invDet
  const c = (aa.sXX * aa.sYU - aa.sXY * aa.sXU) * invDet
  const b = (aa.sYY * aa.sXV - aa.sXY * aa.sYV) * invDet
  const d = (aa.sXX * aa.sYV - aa.sXY * aa.sXV) * invDet
  const e = dstCenter.x - a * srcCenter.x - c * srcCenter.y
  const f = dstCenter.y - b * srcCenter.x - d * srcCenter.y
  return new DOMMatrixReadOnly([a, b, c, d, e, f])
}

/** Similarity transform determined by two point pairs. */
function similarityTransform(
  p: Point,
  s0: Point,
  s1: Point,
  d0: Point,
  d1: Point
): Point {
  const dx = s1.x - s0.x
  const dy = s1.y - s0.y
  const lenSq = dx * dx + dy * dy
  return lenSq < 1e-12
    ? { ...d0 }
    : makeSimilarityMatrix(s0, d0, d1, dx, dy, lenSq).transformPoint(p)
}

function makeSimilarityMatrix(
  s0: Point,
  d0: Point,
  d1: Point,
  dx: number,
  dy: number,
  lenSq: number
): DOMMatrixReadOnly {
  const du = d1.x - d0.x
  const dv = d1.y - d0.y
  const a = (dx * du + dy * dv) / lenSq
  const b = (dx * dv - dy * du) / lenSq
  const e = d0.x - a * s0.x + b * s0.y
  const f = d0.y - b * s0.x - a * s0.y
  return new DOMMatrixReadOnly([a, b, -b, a, e, f])
}
