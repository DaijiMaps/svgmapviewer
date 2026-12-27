import { describe, it, expect } from '@rstest/core'

import {
  distance,
  findNonCollinearNeighbors,
  computeAffineMatrix,
  similarityTransform,
} from './affine'
import type { Point, Ref } from './ref-types'

const pt = (x: number, y: number): Point => ({ x, y })
const ref = (geo: Point, svg: Point = geo): Ref => ({ geo, svg }) as Ref

function expectPointClose(actual: Point, expected: Point, digits = 6) {
  expect(actual.x).toBeCloseTo(expected.x, digits)
  expect(actual.y).toBeCloseTo(expected.y, digits)
}

describe('distance', () => {
  it('computes Euclidean distance between two points', () => {
    expect(distance(pt(1, 2), pt(4, 6))).toBe(5)
    expect(distance(pt(3, 3), pt(3, 3))).toBe(0)
  })
})

describe('findNonCollinearNeighbors', () => {
  const origin = ref(pt(0, 0))

  it('skips collinear candidates and returns the first non-collinear pair', () => {
    const c1 = ref(pt(1, 1)) // collinear with origin and c2
    const c2 = ref(pt(2, 2)) // collinear with origin and c1
    const c3 = ref(pt(1, 0)) // non-collinear with c1

    const pair = findNonCollinearNeighbors(origin, [origin, c1, c2, c3], 'geo')
    expect(pair).toEqual([c1, c3])
  })

  it('returns null when all candidates are collinear or fewer than 2 exist', () => {
    const collinear = [origin, ref(pt(1, 2)), ref(pt(2, 4)), ref(pt(-3, -6))]
    expect(findNonCollinearNeighbors(origin, collinear, 'geo')).toBeNull()
    expect(
      findNonCollinearNeighbors(origin, [origin, ref(pt(1, 0))], 'geo')
    ).toBeNull()
  })
})

describe('computeAffineMatrix', () => {
  it('fits a similarity transform when input points are collinear', () => {
    // 2x uniform scale + (+10, +20) offset: (x, y) -> (2x + 10, 2y + 20)
    const ps = [pt(0, 0), pt(1, 1), pt(2, 2)]
    const qs = [pt(10, 20), pt(12, 22), pt(14, 24)]

    const m = computeAffineMatrix(ps, qs)
    expectPointClose(m.transformPoint(pt(5, 5)), pt(20, 30))
  })

  it('falls back to pure centroid translation when all input points coincide', () => {
    const ps = [pt(1, 1), pt(1, 1), pt(1, 1)]
    const qs = [pt(10, 20), pt(12, 22), pt(14, 24)] // centroid oq = (12, 22), shift = (+11, +21)

    const m = computeAffineMatrix(ps, qs)
    expectPointClose(m.transformPoint(pt(5, 5)), pt(16, 26))
  })

  it('recovers exact pure translation', () => {
    const ps = [pt(0, 0), pt(4, 0), pt(0, 3)]
    const qs = ps.map((p) => pt(p.x + 15, p.y - 8))

    const m = computeAffineMatrix(ps, qs)
    expectPointClose(m.transformPoint(pt(2, 1)), pt(17, -7))
  })

  it('recovers exact uniform scaling and 90-degree rotation', () => {
    // 2x scale + 90 deg CCW rotation: (x, y) -> (-2y, 2x)
    const ps = [pt(0, 0), pt(1, 0), pt(0, 1)]
    const qs = [pt(0, 0), pt(0, 2), pt(-2, 0)]

    const m = computeAffineMatrix(ps, qs)
    expectPointClose(m.transformPoint(pt(3, 4)), pt(-8, 6))
  })

  it('recovers an exact 3-point general affine transform (shear + non-uniform scale + shift)', () => {
    // Target transform: x' = 2x + 3y + 10,  y' = -x + 4y - 5
    const forward = (p: Point): Point =>
      pt(2 * p.x + 3 * p.y + 10, -p.x + 4 * p.y - 5)

    const ps = [pt(1, 2), pt(5, 1), pt(2, 6)]
    const qs = ps.map(forward)

    const m = computeAffineMatrix(ps, qs)

    // Every input vertex maps with zero residual
    ps.forEach((p, i) => expectPointClose(m.transformPoint(p), qs[i]))

    // Arbitrary interior/exterior test point matches exact formula
    const probe = pt(-3, 7)
    expectPointClose(m.transformPoint(probe), forward(probe))
  })
})

describe('similarityTransform', () => {
  it('maps using rotation, uniform scale, and translation from two pairs', () => {
    // Rotate 90 deg CCW and scale by 3 around origin, then translate by (+1, +2)
    const p0 = pt(0, 0)
    const p1 = pt(1, 0)
    const q0 = pt(1, 2)
    const q1 = pt(1, 5) // delta = (0, 3) -> 3x scale, +90 deg

    const result = similarityTransform(pt(2, 1), p0, p1, q0, q1)
    // (2, 1) -> rotated/scaled (-3, 6) + (1, 2) = (-2, 8)
    expectPointClose(result, pt(-2, 8))
  })

  it('falls back to q0 when p0 and p1 are coincident', () => {
    const result = similarityTransform(
      pt(9, 9),
      pt(2, 2),
      pt(2, 2),
      pt(7, 8),
      pt(10, 10)
    )
    expectPointClose(result, pt(7, 8))
  })
})
