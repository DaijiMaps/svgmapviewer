import { vecAdd, vecDiv, vecScale } from '../vec/prefixed'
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
function interpolate(ctx: Ctx, target: Point, keySrc: Key, keyDst: Key): Point {
  return ctx.refs.length === 1
    ? interpolateOne(ctx.refs[0], target, keySrc, keyDst)
    : ctx.refs.length === 2
      ? interpolateTwo(ctx.refs[0], ctx.refs[1], target, keySrc, keyDst)
      : interpolateMany(ctx, target, keySrc, keyDst)
}

// Single reference point: translation only
function interpolateOne(
  p: Ref,
  target: Point,
  keySrc: Key,
  keyDst: Key
): Point {
  return new DOMMatrixReadOnly()
    .translate(p[keyDst].x - p[keySrc].x, p[keyDst].y - p[keySrc].y)
    .transformPoint(target)
}

// Two reference points: similarity transform (rotation, uniform scale, translation)
function interpolateTwo(
  p: Ref,
  q: Ref,
  target: Point,
  keySrc: Key,
  keyDst: Key
): Point {
  return similarityTransform(target, p[keySrc], q[keySrc], p[keyDst], q[keyDst])
}

function interpolateMany(
  ctx: Ctx,
  target: Point,
  keySrc: Key,
  keyDst: Key
): Point {
  // If the target nearly coincides with a reference point, return its mapped coordinates directly
  const exact = ctx.refs.find((ref) => distance(target, ref[keySrc]) < 1e-9)
  return exact !== undefined
    ? { ...exact[keyDst] }
    : weightedLocalAffine(ctx, target, keySrc, keyDst)
}

function weightedLocalAffine(
  ctx: Ctx,
  target: Point,
  keySrc: Key,
  keyDst: Key
): Point {
  // Sort reference points by distance to the target (nearest first)
  const sorted = ctx.refs.toSorted(
    (a, b) => distance(target, a[keySrc]) - distance(target, b[keySrc])
  )

  // Compute the weighted average of local affine transforms built from each point and 2 non-collinear neighbors
  const { est, weightSum } = computeWeightedAverage(
    ctx,
    target,
    keySrc,
    keyDst,
    sorted
  )

  return vecDiv(est, weightSum)
}

function computeWeightedAverage(
  ctx: Ctx,
  target: Point,
  keySrc: Key,
  keyDst: Key,
  sorted: Refs
) {
  // Compute global affine transform (least squares) as a fallback
  const globalMatrix = ctx.globalMatrixFrom[keySrc]

  // Compute the weighted average of local affine transforms built from each point and 2 non-collinear neighbors
  return sorted.reduce(
    (acc, p0) => {
      const d = distance(target, p0[keySrc])
      const weight = 1 / Math.pow(d, ctx.power)
      const neighbors = findNonCollinearNeighbors(p0, sorted, keySrc)
      const localMatrix: DOMMatrixReadOnly =
        neighbors !== null
          ? computeAffineMatrix(
              [p0[keySrc], neighbors[0][keySrc], neighbors[1][keySrc]],
              [p0[keyDst], neighbors[0][keyDst], neighbors[1][keyDst]]
            )
          : globalMatrix
      const localEst = localMatrix.transformPoint(target)
      return {
        est: vecAdd(acc.est, vecScale(localEst, weight)),
        weightSum: acc.weightSum + weight,
      }
    },
    { est: { x: 0, y: 0 }, weightSum: 0 }
  )
}

function globalMatrix(refs: Refs, keySrc: Key, keyDst: Key): DOMMatrixReadOnly {
  return computeAffineMatrix(
    refs.map((r) => r[keySrc]),
    refs.map((r) => r[keyDst])
  )
}
