import { expect, test } from '@rstest/core'

import {
  estimateGeoFromSvg,
  estimateSvgFromGeo,
  makeEstimateContext,
} from './estimate'
import type { Point, Refs } from './estimate-types'

function expectPointClose(actual: Point, expected: Point, numDigits = 6) {
  expect(actual.x).toBeCloseTo(expected.x, numDigits)
  expect(actual.y).toBeCloseTo(expected.y, numDigits)
}

test('empty refs throws', () => {
  expect(() => makeEstimateContext([])).toThrow(
    'At least 1 reference point is required.'
  )
})

test('one ref', () => {
  const refs: Refs = [{ geo: { x: 10, y: 20 }, svg: { x: 110, y: 70 } }]
  const ctx = makeEstimateContext(refs)

  expectPointClose(estimateSvgFromGeo(ctx, { x: 10, y: 20 }), { x: 110, y: 70 })
  expectPointClose(estimateSvgFromGeo(ctx, { x: 15, y: 25 }), { x: 115, y: 75 })
  expectPointClose(estimateGeoFromSvg(ctx, { x: 115, y: 75 }), { x: 15, y: 25 })
})

test('two refs', () => {
  // Scale by 2, rotate +90 deg CCW, translate by (10, 20)
  // (x, y) -> (10 - 2y, 20 + 2x)
  const refs: Refs = [
    { geo: { x: 0, y: 0 }, svg: { x: 10, y: 20 } },
    { geo: { x: 1, y: 0 }, svg: { x: 10, y: 22 } },
  ]
  const ctx = makeEstimateContext(refs)

  expectPointClose(estimateSvgFromGeo(ctx, { x: 0, y: 1 }), { x: 8, y: 20 })
  expectPointClose(estimateSvgFromGeo(ctx, { x: 3, y: 4 }), { x: 2, y: 26 })
  expectPointClose(estimateGeoFromSvg(ctx, { x: 2, y: 26 }), { x: 3, y: 4 })
})

test('deduplicates refs with identical source points, keeping the latest', () => {
  const refs: Refs = [
    { geo: { x: 5, y: 5 }, svg: { x: 50, y: 60 } },
    { geo: { x: 5, y: 5 }, svg: { x: 80, y: 90 } },
  ]
  const ctx = makeEstimateContext(refs)

  // Latest ref offset is (+75, +85), so (10, 10) -> (85, 95)
  expectPointClose(estimateSvgFromGeo(ctx, { x: 10, y: 10 }), { x: 85, y: 95 })
})

test('three refs', () => {
  // Full affine transform: u = 2x + 3y + 10, v = -x + 4y - 5
  const transform = ({ x, y }: Point): Point => ({
    x: 2 * x + 3 * y + 10,
    y: -x + 4 * y - 5,
  })
  const geos: readonly Point[] = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 0, y: 10 },
  ]
  const refs: Refs = geos.map((geo) => ({ geo, svg: transform(geo) }))
  const ctx = makeEstimateContext(refs)

  const sample: Point = { x: 4, y: 7 }
  const expectedSvg = transform(sample)

  for (const ref of refs) {
    expectPointClose(estimateSvgFromGeo(ctx, ref.geo), ref.svg)
    expectPointClose(estimateGeoFromSvg(ctx, ref.svg), ref.geo)
  }
  expectPointClose(estimateSvgFromGeo(ctx, sample), expectedSvg)
  expectPointClose(estimateGeoFromSvg(ctx, expectedSvg), sample)
})

test('many refs with exact affine transform', () => {
  // Realistic geographic coordinates (small span around Tokyo)
  const origin: Point = { x: 139.7, y: 35.6 }
  const toSvg = ({ x, y }: Point): Point => ({
    x: (x - origin.x) * 100000 + 200,
    y: (y - origin.y) * -120000 + 300,
  })
  const geos: readonly Point[] = [
    { x: 139.7, y: 35.6 },
    { x: 139.701, y: 35.6 },
    { x: 139.7, y: 35.601 },
    { x: 139.701, y: 35.601 },
    { x: 139.7005, y: 35.6003 },
  ]
  const refs: Refs = geos.map((geo) => ({ geo, svg: toSvg(geo) }))
  const ctx = makeEstimateContext(refs)

  const sample: Point = { x: 139.7002, y: 35.6007 }
  const expectedSvg = toSvg(sample)

  expectPointClose(estimateSvgFromGeo(ctx, sample), expectedSvg, 5)
  expectPointClose(estimateGeoFromSvg(ctx, expectedSvg), sample, 7)
})

test('many refs with local warp respects power weighting', () => {
  // Base identity mapping with one warped corner
  const refs: Refs = [
    { geo: { x: 0, y: 0 }, svg: { x: 0, y: 0 } },
    { geo: { x: 10, y: 0 }, svg: { x: 10, y: 0 } },
    { geo: { x: 0, y: 10 }, svg: { x: 0, y: 10 } },
    { geo: { x: 10, y: 10 }, svg: { x: 12, y: 12 } },
  ]
  const ctxLow = makeEstimateContext(refs, 1)
  const ctxHigh = makeEstimateContext(refs, 4)

  // Exact match returns reference point directly
  expectPointClose(estimateSvgFromGeo(ctxLow, { x: 10, y: 10 }), {
    x: 12,
    y: 12,
  })

  // Near (0, 0), higher power pulls estimate closer to the unwarped local plane
  const nearOrigin: Point = { x: 0.5, y: 0.5 }
  const estLow = estimateSvgFromGeo(ctxLow, nearOrigin)
  const estHigh = estimateSvgFromGeo(ctxHigh, nearOrigin)

  expect(Math.abs(estHigh.x - nearOrigin.x)).toBeLessThan(
    Math.abs(estLow.x - nearOrigin.x)
  )
  expect(Math.abs(estHigh.y - nearOrigin.y)).toBeLessThan(
    Math.abs(estLow.y - nearOrigin.y)
  )
})

test('collinear refs fall back to translation', () => {
  const refs: Refs = [
    { geo: { x: 0, y: 0 }, svg: { x: 10, y: 20 } },
    { geo: { x: 1, y: 1 }, svg: { x: 11, y: 21 } },
    { geo: { x: 2, y: 2 }, svg: { x: 12, y: 22 } },
  ]
  const ctx = makeEstimateContext(refs)

  expectPointClose(estimateSvgFromGeo(ctx, { x: 3, y: 5 }), { x: 13, y: 25 })
})
