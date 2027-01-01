import { expect, test } from '@rstest/core'

import type { Point, Refs } from './estimate-types'

import { haversineDistance } from './distance'
import {
  estimateGeoFromSvg,
  estimateMeter,
  estimateSvgFromGeo,
  makeEstimateContext,
} from './estimate'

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

test('estimateMeter returns SVG pixels per meter for a 100m x 100m area', () => {
  // Around Tokyo (lon 139.7, lat 35.6), map a 100m x 100m box to 500px x 500px (5 px/m)
  const origin: Point = { x: 139.7, y: 35.6 }
  const degPerMeterLat = 180 / (Math.PI * 6371000)
  const degPerMeterLon = degPerMeterLat / Math.cos((origin.y * Math.PI) / 180)
  const pxPerMeter = 5

  const toGeo = (mx: number, my: number): Point => ({
    x: origin.x + mx * degPerMeterLon,
    y: origin.y + my * degPerMeterLat,
  })
  const refs: Refs = [
    { geo: toGeo(0, 0), svg: { x: 0, y: 500 } },
    { geo: toGeo(100, 0), svg: { x: 500, y: 500 } },
    { geo: toGeo(0, 100), svg: { x: 0, y: 0 } },
    { geo: toGeo(100, 100), svg: { x: 500, y: 0 } },
  ]
  const ctx = makeEstimateContext(refs)

  expect(estimateMeter(ctx, toGeo(50, 50))).toBeCloseTo(pxPerMeter, 4)
  // Also accurate directly at a reference point
  expect(estimateMeter(ctx, toGeo(0, 0))).toBeCloseTo(pxPerMeter, 4)
})

test('estimateMeter handles rotation and high latitude', () => {
  // Oslo (lon 10.752, lat 59.914) where 1 deg lon is ~half of 1 deg lat
  const origin: Point = { x: 10.752, y: 59.914 }
  const pxPerMeter = 8
  const angle = Math.PI / 6 // 30 deg rotation
  const cosA = Math.cos(angle)
  const sinA = Math.sin(angle)

  const degPerMeterLat = 180 / (Math.PI * 6371000)
  const degPerMeterLon = degPerMeterLat / Math.cos((origin.y * Math.PI) / 180)
  const toGeo = (mx: number, my: number): Point => ({
    x: origin.x + mx * degPerMeterLon,
    y: origin.y + my * degPerMeterLat,
  })
  const toSvg = (mx: number, my: number): Point => ({
    x: pxPerMeter * (mx * cosA - my * sinA),
    y: -pxPerMeter * (mx * sinA + my * cosA),
  })

  const refs: Refs = [
    { geo: toGeo(0, 0), svg: toSvg(0, 0) },
    { geo: toGeo(100, 0), svg: toSvg(100, 0) },
    { geo: toGeo(0, 100), svg: toSvg(0, 100) },
  ]
  const ctx = makeEstimateContext(refs)

  expect(estimateMeter(ctx, origin)).toBeCloseTo(pxPerMeter, 4)
  // At 60m north, longitude degrees are slightly narrower so scale increases slightly
  expect(estimateMeter(ctx, toGeo(40, 60))).toBeCloseTo(pxPerMeter, 3)
})

test('estimateMeter returns RMS scale for anisotropic mapping', () => {
  const origin: Point = { x: 0, y: 0 }
  const degPerMeter = 180 / (Math.PI * 6371000)
  const sx = 4
  const sy = 6

  const toGeo = (mx: number, my: number): Point => ({
    x: origin.x + mx * degPerMeter,
    y: origin.y + my * degPerMeter,
  })
  const refs: Refs = [
    { geo: toGeo(0, 0), svg: { x: 0, y: 0 } },
    { geo: toGeo(100, 0), svg: { x: 100 * sx, y: 0 } },
    { geo: toGeo(0, 100), svg: { x: 0, y: 100 * sy } },
  ]
  const ctx = makeEstimateContext(refs)

  expect(estimateMeter(ctx, toGeo(50, 50))).toBeCloseTo(
    Math.sqrt((sx * sx + sy * sy) / 2),
    4
  )
})

test('estimateMeter matches local scale on a warped map', () => {
  const origin: Point = { x: 139.7, y: 35.6 }
  const degPerMeterLat = 180 / (Math.PI * 6371000)
  const degPerMeterLon = degPerMeterLat / Math.cos((origin.y * Math.PI) / 180)
  const toGeo = (mx: number, my: number): Point => ({
    x: origin.x + mx * degPerMeterLon,
    y: origin.y + my * degPerMeterLat,
  })

  // Stretched along the far corner (100m, 100m) -> (1400, 1400)
  const refs: Refs = [
    { geo: toGeo(0, 0), svg: { x: 0, y: 0 } },
    { geo: toGeo(100, 0), svg: { x: 1000, y: 0 } },
    { geo: toGeo(0, 100), svg: { x: 0, y: 1000 } },
    { geo: toGeo(100, 100), svg: { x: 1400, y: 1400 } },
  ]
  const ctx = makeEstimateContext(refs)

  const nearOrigin = estimateMeter(ctx, toGeo(5, 5))
  const nearWarped = estimateMeter(ctx, toGeo(95, 95))

  expect(nearOrigin).toBeCloseTo(10, 0)
  expect(nearWarped).toBeGreaterThan(nearOrigin)
})

test('estimateMeter is consistent with haversineDistance for a 1-ref fallback', () => {
  const origin: Point = { x: 139.7, y: 35.6 }
  const ctx = makeEstimateContext([{ geo: origin, svg: { x: 0, y: 0 } }])
  const step = 1e-4
  const e =
    step / haversineDistance(origin, { x: origin.x + step, y: origin.y })
  const n =
    step / haversineDistance(origin, { x: origin.x, y: origin.y + step })
  const expected = Math.sqrt((e * e + n * n) / 2)

  expect(estimateMeter(ctx, origin)).toBeCloseTo(expected, 10)
})
