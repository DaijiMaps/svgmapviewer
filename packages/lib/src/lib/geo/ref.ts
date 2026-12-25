import {
  computeAffineMatrix,
  distance,
  findNonCollinearNeighbors,
  similarityTransform,
} from './affine'
import type { Ctx, Key, Point, Ref, Refs } from './ref-types'

function fail(message: string): never {
  // eslint-disable-next-line functional/no-throw-statements
  throw new Error(message)
}

/**
 * Create a transformation context from a list of reference points.
 * @param refs Array of reference points (3 or more recommended).
 * @param power Distance decay exponent (default 2; higher values give more weight to nearby reference points).
 */
export function makeEstimateContext(refs: Refs, power = 2): Ctx {
  const globalMatrixFrom: Ctx['globalMatrixFrom'] = {
    geo: globalMatrix(refs, 'geo', 'svg'),
    svg: globalMatrix(refs, 'svg', 'geo'),
  }
  return refs.length === 0
    ? fail('At least 1 reference point is required.')
    : { power, refs, globalMatrixFrom }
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
function interpolate(ctx: Ctx, target: Point, fromKey: Key, toKey: Key): Point {
  return ctx.refs.length === 1
    ? interpolateOne(ctx.refs[0], target, fromKey, toKey)
    : ctx.refs.length === 2
      ? interpolateTwo(ctx.refs[0], ctx.refs[1], target, fromKey, toKey)
      : interpolateMany(ctx, target, fromKey, toKey)
}

// Single reference point: translation only
function interpolateOne(
  p: Ref,
  target: Point,
  fromKey: Key,
  toKey: Key
): Point {
  return new DOMMatrixReadOnly()
    .translate(p[toKey].x - p[fromKey].x, p[toKey].y - p[fromKey].y)
    .transformPoint(target)
}

// Two reference points: similarity transform (rotation, uniform scale, translation)
function interpolateTwo(
  p: Ref,
  q: Ref,
  target: Point,
  fromKey: Key,
  toKey: Key
): Point {
  return similarityTransform(target, p[fromKey], q[fromKey], p[toKey], q[toKey])
}

function interpolateMany(
  ctx: Ctx,
  target: Point,
  fromKey: Key,
  toKey: Key
): Point {
  // If the target nearly coincides with a reference point, return its mapped coordinates directly
  const exact = ctx.refs.find((ref) => distance(target, ref[fromKey]) < 1e-9)
  return exact !== undefined
    ? { ...exact[toKey] }
    : weightedLocalAffine(ctx, target, fromKey, toKey)
}

function weightedLocalAffine(
  ctx: Ctx,
  target: Point,
  fromKey: Key,
  toKey: Key
): Point {
  // Sort reference points by distance to the target (nearest first)
  const sorted = ctx.refs.toSorted(
    (a, b) => distance(target, a[fromKey]) - distance(target, b[fromKey])
  )

  // Compute global affine transform (least squares) as a fallback
  const globalMatrix = ctx.globalMatrixFrom[fromKey]

  // Compute the weighted average of local affine transforms built from each point and 2 non-collinear neighbors
  const { estX, estY, weightSum } = sorted.reduce(
    (acc, p0) => {
      const d = distance(target, p0[fromKey])
      const weight = 1 / Math.pow(d, ctx.power)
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

function globalMatrix(refs: Refs, fromKey: Key, toKey: Key): DOMMatrixReadOnly {
  return computeAffineMatrix(
    refs.map((r) => r[fromKey]),
    refs.map((r) => r[toKey])
  )
}
