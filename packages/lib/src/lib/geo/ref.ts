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
function interpolate(ctx: Ctx, target: Point, ka: Key, kb: Key): Point {
  return ctx.refs.length === 1
    ? interpolateOne(ctx.refs[0], target, ka, kb)
    : ctx.refs.length === 2
      ? interpolateTwo(ctx.refs[0], ctx.refs[1], target, ka, kb)
      : interpolateMany(ctx, target, ka, kb)
}

// Single reference point: translation only
function interpolateOne(p: Ref, target: Point, ka: Key, kb: Key): Point {
  return new DOMMatrixReadOnly()
    .translate(p[kb].x - p[ka].x, p[kb].y - p[ka].y)
    .transformPoint(target)
}

// Two reference points: similarity transform (rotation, uniform scale, translation)
function interpolateTwo(
  p: Ref,
  q: Ref,
  target: Point,
  ka: Key,
  kb: Key
): Point {
  return similarityTransform(target, p[ka], q[ka], p[kb], q[kb])
}

function interpolateMany(ctx: Ctx, target: Point, ka: Key, kb: Key): Point {
  // If the target nearly coincides with a reference point, return its mapped coordinates directly
  const exact = ctx.refs.find((ref) => distance(target, ref[ka]) < 1e-9)
  return exact !== undefined
    ? { ...exact[kb] }
    : weightedLocalAffine(ctx, target, ka, kb)
}

function computeWeightedAverage(
  ctx: Ctx,
  target: Point,
  ka: Key,
  kb: Key,
  sorted: Refs
) {
  // Compute global affine transform (least squares) as a fallback
  const globalMatrix = ctx.globalMatrixFrom[ka]

  // Compute the weighted average of local affine transforms built from each point and 2 non-collinear neighbors
  return sorted.reduce(
    (acc, p0) => {
      const d = distance(target, p0[ka])
      const weight = 1 / Math.pow(d, ctx.power)
      const neighbors = findNonCollinearNeighbors(p0, sorted, ka)
      const localMatrix: DOMMatrixReadOnly =
        neighbors !== null
          ? computeAffineMatrix(
              [p0[ka], neighbors[0][ka], neighbors[1][ka]],
              [p0[kb], neighbors[0][kb], neighbors[1][kb]]
            )
          : globalMatrix
      const localEst = localMatrix.transformPoint(target)
      return {
        est: {
          x: acc.est.x + localEst.x * weight,
          y: acc.est.y + localEst.y * weight,
        },
        weightSum: acc.weightSum + weight,
      }
    },
    { est: { x: 0, y: 0 }, weightSum: 0 }
  )
}

function weightedLocalAffine(ctx: Ctx, target: Point, ka: Key, kb: Key): Point {
  // Sort reference points by distance to the target (nearest first)
  const sorted = ctx.refs.toSorted(
    (a, b) => distance(target, a[ka]) - distance(target, b[ka])
  )

  // Compute the weighted average of local affine transforms built from each point and 2 non-collinear neighbors
  const { est, weightSum } = computeWeightedAverage(ctx, target, ka, kb, sorted)

  return {
    x: est.x / weightSum,
    y: est.y / weightSum,
  }
}

function globalMatrix(refs: Refs, ka: Key, kb: Key): DOMMatrixReadOnly {
  return computeAffineMatrix(
    refs.map((r) => r[ka]),
    refs.map((r) => r[kb])
  )
}
