import type {
  Ctx,
  Key,
  Point,
  PrecomputedRef,
  Ref,
  Refs,
} from './estimate-types'

import { fail } from '../utils'
import {
  vecAdd,
  vecDist,
  vecDiv,
  vecScale,
  vecSq,
  vecSub,
  vecTransform,
  vecVec,
  vecZero,
  type VecVec,
} from '../vec/prefixed'
import { computeAffineMatrix, findNonCollinearNeighbors } from './affine'
import { haversineDistance } from './distance'

const DUPLICATE_EPS = 1e-9
const METER_STEP_DEG = 1e-5

/**
 * Create a transformation context from a list of reference points.
 * @param refs Array of reference points (3 or more recommended).
 * @param power Distance decay exponent (default 2; higher values give more weight to nearby reference points).
 */
export function makeEstimateContext(refs: Refs, power = 2): Ctx {
  const uniqueRefs = deduplicateRefs(refs)
  return uniqueRefs.length === 0
    ? fail('At least 1 reference point is required.')
    : makeEstimateContext1(uniqueRefs, power)
}

function makeEstimateContext1(refs: Refs, power: number): Ctx {
  const globalMatrixFrom = {
    geo: refsToMatrix(refs, 'geo', 'svg'),
    svg: refsToMatrix(refs, 'svg', 'geo'),
  }
  return {
    power,
    refs,
    globalMatrixFrom,
    localMatrices: buildLocalMatrices(refs, globalMatrixFrom),
  }
}

function deduplicateRefs(refs: Refs): Refs {
  const f = (acc: Refs, ref: Ref) =>
    acc.some((existing) => isDuplicateRef(existing, ref)) ? acc : [ref, ...acc]
  return refs.reduceRight<Refs>(f, [])
}

function isDuplicateRef(a: Ref, b: Ref): boolean {
  return (
    vecDist(a.geo, b.geo) < DUPLICATE_EPS ||
    vecDist(a.svg, b.svg) < DUPLICATE_EPS
  )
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
 * Estimate SVG pixels corresponding to 1 meter at the given geographic coordinates.
 */
export function estimateMeter(ctx: Ctx, geo: Point): number {
  const e = svgPerMeter(ctx, geo, vecVec(METER_STEP_DEG, 0))
  const n = svgPerMeter(ctx, geo, vecVec(0, METER_STEP_DEG))
  return Math.sqrt((vecSq(e) + vecSq(n)) / 2)
}

function svgPerMeter(ctx: Ctx, geo: Point, offset: Point): VecVec {
  const a = vecSub(geo, offset)
  const b = vecAdd(geo, offset)
  const distM = haversineDistance(a, b)
  const dSvg = vecSub(estimateSvgFromGeo(ctx, b), estimateSvgFromGeo(ctx, a))
  return vecDiv(dSvg, distM)
}

/**
 * Local affine interpolation using IDW (Inverse Distance Weighting).
 */
function interpolate(ctx: Ctx, target: Point, keySrc: Key, keyDst: Key): Point {
  return ctx.refs.length < 3
    ? vecTransform(target, ctx.globalMatrixFrom[keySrc])
    : interpolateMany(ctx, target, keySrc, keyDst)
}

function interpolateMany(
  ctx: Ctx,
  target: Point,
  keySrc: Key,
  keyDst: Key
): Point {
  // If the target nearly coincides with a reference point, return its mapped coordinates directly
  const exact = ctx.refs.find((ref) => vecDist(target, ref[keySrc]) < 1e-9)
  return exact !== undefined
    ? { ...exact[keyDst] }
    : weightedLocalAffine(ctx, target, keySrc)
}

type EstSum = Readonly<{ est: VecVec; weightSum: number }>

function weightedLocalAffine(ctx: Ctx, target: Point, keySrc: Key): Point {
  const { est, weightSum } = computeWeightedAverage(ctx, target, keySrc)
  return vecDiv(est, weightSum)
}

function computeWeightedAverage(ctx: Ctx, target: Point, keySrc: Key): EstSum {
  const accumulate = (
    { est, weightSum }: EstSum,
    { ref, localMatrixFrom }: PrecomputedRef
  ): EstSum => {
    const d = vecDist(target, ref[keySrc])
    const weight = 1 / Math.pow(d, ctx.power)
    const localEst = vecTransform(target, localMatrixFrom[keySrc])
    return {
      est: vecAdd(est, vecScale(localEst, weight)),
      weightSum: weightSum + weight,
    }
  }

  return ctx.localMatrices.reduce(accumulate, { est: vecZero, weightSum: 0 })
}

function buildLocalMatrices(
  refs: Refs,
  globalMatrixFrom: Readonly<Record<Key, DOMMatrixReadOnly>>
): readonly PrecomputedRef[] {
  return refs.length < 3 ? [] : buildLocalMatricesMany(refs, globalMatrixFrom)
}

function buildLocalMatricesMany(
  refs: Refs,
  globalMatrixFrom: Readonly<Record<Key, DOMMatrixReadOnly>>
): readonly PrecomputedRef[] {
  const matrixFor = makeMatrixFor(refs, globalMatrixFrom)
  return refs.map((ref) => ({
    ref,
    localMatrixFrom: {
      geo: matrixFor(ref, 'geo', 'svg'),
      svg: matrixFor(ref, 'svg', 'geo'),
    },
  }))
}

function makeMatrixFor(
  refs: Refs,
  globalMatrixFrom: Readonly<Record<Key, DOMMatrixReadOnly>>
) {
  return function (p0: Ref, keySrc: Key, keyDst: Key): DOMMatrixReadOnly {
    const compare = makeCompareRefs(p0, keySrc)
    const sorted = refs.toSorted(compare)
    const neighbors = findNonCollinearNeighbors(p0, sorted, keySrc)
    return neighbors === null
      ? globalMatrixFrom[keySrc]
      : refsToMatrix([p0, neighbors[0], neighbors[1]], keySrc, keyDst)
  }
}

function makeCompareRefs(p0: Ref, key: Key) {
  return function (a: Ref, b: Ref) {
    return vecDist(a[key], p0[key]) - vecDist(b[key], p0[key])
  }
}

function refsToMatrix(refs: Refs, keySrc: Key, keyDst: Key): DOMMatrixReadOnly {
  return computeAffineMatrix(
    refs.map((r) => r[keySrc]),
    refs.map((r) => r[keyDst])
  )
}
