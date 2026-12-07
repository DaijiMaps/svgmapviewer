import type { AnimationMatrix, ZoomSync } from '../../../types'
import { dommatrixreadonly as matrix } from '../../matrix/dommatrixreadonly'
import { trunc2, trunc4 } from '../../utils'
import { type VecVec } from '../../vec/prefixed'
import { fromSvgToContainer, invertScrollOffset } from './coord'
import type { LayoutCoord } from './layout-types'

export const MINIMAP_SCALE = 0.25
const ZOOM_EPS = 1.001

export function matrixToString4(m: DOMMatrixReadOnly): string {
  return `matrix(${trunc4(m.a)}, ${trunc4(m.b)}, ${trunc4(m.c)}, ${trunc4(m.d)}, ${trunc2(m.e)}, ${trunc2(m.f)})`
}

function scaleMiniMapMatrix(
  m: DOMMatrixReadOnly,
  scale: number
): DOMMatrixReadOnly {
  return new DOMMatrixReadOnly([m.a, m.b, m.c, m.d, m.e * scale, m.f * scale])
}

function isValidLayout(l: Readonly<LayoutCoord>): boolean {
  return l.container.width > 0 && l.container.height > 0 && l.svgScale > 0
}

export function isValidZoom(zp: number, zq: number): boolean {
  return zp > ZOOM_EPS || zq > ZOOM_EPS
}

export function getLayoutZoom(
  origLayout: Readonly<LayoutCoord>,
  layout: Readonly<LayoutCoord>
): number {
  return isValidLayout(origLayout) && isValidLayout(layout)
    ? origLayout.svgScale / layout.svgScale
    : 1
}

export function isMiniMapZoomed(
  origLayout: Readonly<LayoutCoord>,
  layout: Readonly<LayoutCoord>,
  zoomSync: Readonly<null | ZoomSync> = null
): boolean {
  const base = getLayoutZoom(origLayout, layout)
  const live =
    zoomSync !== null && zoomSync.s > 0 && Number.isFinite(zoomSync.s)
      ? base * zoomSync.s
      : base
  return isValidZoom(base, live)
}

function calcBaseMatrix(
  origLayout: Readonly<LayoutCoord>,
  layout: Readonly<LayoutCoord>,
  domScroll: Readonly<null | VecVec> = null
): DOMMatrixReadOnly {
  if (!isValidLayout(origLayout) || !isValidLayout(layout)) {
    return matrix()
  }
  const mOrig = fromSvgToContainer(origLayout)
  const mCurr = fromSvgToContainer(layout)
  const t = mOrig.multiply(mCurr.inverse())
  if (domScroll === null) {
    return t
  }
  const offset = invertScrollOffset(domScroll)
  const dx = offset.x - layout.scroll.x
  const dy = offset.y - layout.scroll.y
  return t.translate(-dx, -dy)
}

function zoomMatrix(
  m: DOMMatrixReadOnly,
  { p, s }: Readonly<ZoomSync>
): DOMMatrixReadOnly {
  return m
    .translate(p.x, p.y)
    .scale(1 / s, 1 / s)
    .translate(-p.x, -p.y)
}

export function calcMiniMapMatrix(
  origLayout: Readonly<LayoutCoord>,
  layout: Readonly<LayoutCoord>,
  domScroll: Readonly<null | VecVec> = null,
  zoomSync: Readonly<null | ZoomSync> = null,
  scale: number = MINIMAP_SCALE
): DOMMatrixReadOnly {
  const base = calcBaseMatrix(origLayout, layout, domScroll)
  const sync =
    zoomSync !== null && zoomSync.s > 0 && Number.isFinite(zoomSync.s)
      ? zoomMatrix(base, zoomSync)
      : base
  return scaleMiniMapMatrix(sync, scale)
}

export function calcMiniMapAnimMatrices(
  origLayout: Readonly<LayoutCoord>,
  layout: Readonly<LayoutCoord>,
  animation: Readonly<AnimationMatrix>,
  domScroll: Readonly<null | VecVec> = null,
  scale: number = MINIMAP_SCALE
): Readonly<{ p: DOMMatrixReadOnly; q: DOMMatrixReadOnly }> {
  const tStart = calcBaseMatrix(origLayout, layout, domScroll)
  const qEnd =
    animation.origin !== null
      ? matrix()
          .translate(animation.origin.x, animation.origin.y)
          .multiply(animation.to)
          .translate(-animation.origin.x, -animation.origin.y)
      : animation.to
  const tEnd = tStart.multiply(qEnd.inverse())
  return {
    p: scaleMiniMapMatrix(tStart, scale),
    q: scaleMiniMapMatrix(tEnd, scale),
  }
}
