import { expect, test } from '@rstest/core'

import { boxBox as box, boxCenter } from '../../src/lib/box/prefixed'
import { vecVec as vec } from '../../src/lib/vec/prefixed'
import {
  animationDone,
  animationHome,
  animationRotate,
  animationZoom,
} from '../../src/lib/viewer/layout/animation'
import { scrollToOffset } from '../../src/lib/viewer/layout/coord'
import {
  expandLayoutCenter,
  expandLayoutSquare,
  initLayout,
  resetLayout,
  rotateLayout,
  scrollLayout,
} from '../../src/lib/viewer/layout/layout'
import {
  calcMiniMapAnimMatrices,
  calcMiniMapMatrix,
  isMiniMapZoomed,
  miniMapZoomEpsAtom,
  MINIMAP_SCALE,
} from '../../src/lib/viewer/layout/minimap'

const container = box(0, 0, 1200, 1000)
const origViewBox = box(0, 0, 100, 100)
const origLayout = initLayout(16, container, origViewBox)
const baseLayout = expandLayoutCenter(expandLayoutSquare(origLayout), 9)

function zoomAt(
  layout: typeof baseLayout,
  s: number,
  origin = boxCenter(container)
) {
  const anim = animationZoom(layout, s, origin)
  return { anim, layout: animationDone(layout, anim) }
}

test('isMiniMapZoomed tracks zoom > 1 across discrete, fast-zoom, and rotation', () => {
  miniMapZoomEpsAtom.set(1.001)
  expect(isMiniMapZoomed(origLayout, baseLayout)).toBe(false)
  expect(
    isMiniMapZoomed(origLayout, baseLayout, { p: vec(600, 500), s: 1.5 })
  ).toBe(true)
  expect(
    isMiniMapZoomed(origLayout, baseLayout, { p: vec(600, 500), s: 0.5 })
  ).toBe(false)

  const rotated = rotateLayout(baseLayout, 90)
  expect(isMiniMapZoomed(origLayout, rotated)).toBe(false)

  const zoomed = zoomAt(rotated, 2).layout
  expect(isMiniMapZoomed(origLayout, zoomed)).toBe(true)
})

test('calcMiniMapMatrix is identity at 1x and scales/translates accurately on zoom & pan', () => {
  const m1 = calcMiniMapMatrix(origLayout, baseLayout)
  expect([m1.a, m1.b, m1.c, m1.d, m1.e, m1.f]).toEqual([1, 0, 0, 1, 0, 0])

  // Zoom 2x around off-center origin (900, 750)
  const origin = vec(900, 750)
  const { layout: zoomed } = zoomAt(baseLayout, 2, origin)
  const mz = calcMiniMapMatrix(origLayout, zoomed)

  expect(mz.a).toBeCloseTo(0.5)
  expect(mz.d).toBeCloseTo(0.5)
  // Fixed point in minimap space is origin * MINIMAP_SCALE
  const fixed = vec(origin.x * MINIMAP_SCALE, origin.y * MINIMAP_SCALE)
  const mapped = mz.transformPoint(fixed)
  expect(mapped.x).toBeCloseTo(fixed.x)
  expect(mapped.y).toBeCloseTo(fixed.y)

  // Pan right by +100px, down by +50px in DOM scroll while 2x zoomed
  const baseDom = scrollToOffset(zoomed.scroll)
  const domScroll = scrollToOffset(vec(baseDom.x + 100, baseDom.y + 50))
  const mp = calcMiniMapMatrix(origLayout, zoomed, domScroll)
  expect(mp.e - mz.e).toBeCloseTo(50 * MINIMAP_SCALE)
  expect(mp.f - mz.f).toBeCloseTo(25 * MINIMAP_SCALE)
})

test('calcMiniMapMatrix handles fast-zoom ZOOM.SYNC identically to committed zoom', () => {
  const origin = vec(300, 250)
  const ms = calcMiniMapMatrix(origLayout, baseLayout, null, {
    p: origin,
    s: 2,
  })
  const mc = calcMiniMapMatrix(origLayout, zoomAt(baseLayout, 2, origin).layout)

  expect(ms.a).toBeCloseTo(mc.a)
  expect(ms.d).toBeCloseTo(mc.d)
  expect(ms.e).toBeCloseTo(mc.e)
  expect(ms.f).toBeCloseTo(mc.f)
})

test('calcMiniMapAnimMatrices matches pre- and post-animation states for zoom, home, and rotate', () => {
  const origin = vec(900, 750)
  const animZ = animationZoom(baseLayout, 2, origin)
  const zoomed = animationDone(baseLayout, animZ)
  const { p, q } = calcMiniMapAnimMatrices(origLayout, baseLayout, animZ.q)
  const expectedTo = calcMiniMapMatrix(origLayout, zoomed)

  expect(p.a).toBeCloseTo(1)
  expect(q.a).toBeCloseTo(expectedTo.a)
  expect(q.e).toBeCloseTo(expectedTo.e)
  expect(q.f).toBeCloseTo(expectedTo.f)

  // Pan off-center while zoomed, then Home animates back to 1x identity
  const baseDom = scrollToOffset(zoomed.scroll)
  const panned = scrollLayout(zoomed, vec(baseDom.x + 120, baseDom.y - 80))
  const animH = animationHome(panned, resetLayout(panned))
  const homeMats = calcMiniMapAnimMatrices(origLayout, panned, animH.q)
  expect(homeMats.q.a).toBeCloseTo(1)
  expect(homeMats.q.d).toBeCloseTo(1)
  expect(homeMats.q.e).toBeCloseTo(0)
  expect(homeMats.q.f).toBeCloseTo(0)

  // Rotate 90deg around container center
  const center = boxCenter(container)
  const animR = animationRotate(zoomed, 90, center)
  const rotated = animationDone(zoomed, animR)
  const rotMats = calcMiniMapAnimMatrices(origLayout, zoomed, animR.q)
  const expectedRot = calcMiniMapMatrix(origLayout, rotated)
  expect(rotMats.q.a).toBeCloseTo(expectedRot.a)
  expect(rotMats.q.b).toBeCloseTo(expectedRot.b)
  expect(rotMats.q.c).toBeCloseTo(expectedRot.c)
  expect(rotMats.q.d).toBeCloseTo(expectedRot.d)
  expect(rotMats.q.e).toBeCloseTo(expectedRot.e)
  expect(rotMats.q.f).toBeCloseTo(expectedRot.f)
})
