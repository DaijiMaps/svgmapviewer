import { createAtom, type Atom } from '@xstate/store'

import type { AnimationMatrix, ZoomSync } from '../../../types/zoom'
import type { LayoutCoord } from './layout-types'

import { dommatrixreadonly as matrix } from '../../matrix/dommatrixreadonly'
import { trunc2, trunc4 } from '../../utils'
import { vecSub, type VecVec } from '../../vec/prefixed'
import { animationMatrix } from './animation'
import { fromSvgToContainer } from './coord'

export const MINIMAP_SCALE = 0.25
export const MINIMAP_ZOOM_EPS = 2.001
export const MINIMAP_FRAME_STROKE_WIDTH = 10

export const miniMapScaleAtom: Atom<number> = createAtom(MINIMAP_SCALE)
export const miniMapZoomEpsAtom: Atom<number> = createAtom(MINIMAP_ZOOM_EPS)
export const miniMapFrameStrokeWidthAtom: Atom<number> = createAtom(
  MINIMAP_FRAME_STROKE_WIDTH
)
export const baseMatrixAtom: Atom<DOMMatrixReadOnly> = createAtom(
  new DOMMatrixReadOnly()
)
export const scrollMatrixAtom: Atom<DOMMatrixReadOnly> = createAtom(
  new DOMMatrixReadOnly()
)

////

export function matrixToString4(m: DOMMatrixReadOnly): string {
  return `matrix(${trunc4(m.a)}, ${trunc4(m.b)}, ${trunc4(m.c)}, ${trunc4(m.d)}, ${trunc2(m.e)}, ${trunc2(m.f)})`
}

function scaleTranslation(
  m: DOMMatrixReadOnly,
  scale: number
): DOMMatrixReadOnly {
  return new DOMMatrixReadOnly([m.a, m.b, m.c, m.d, m.e * scale, m.f * scale])
}

function isValidLayout(l: Readonly<LayoutCoord>): boolean {
  return l.container.width > 0 && l.container.height > 0 && l.svgScale > 0
}

export function isValidZoom(zp: number, zq: number): boolean {
  const eps = miniMapZoomEpsAtom.get()
  return zp > eps || zq > eps
}

export function getLayoutZoom(
  origLayout: Readonly<LayoutCoord>,
  layout: Readonly<LayoutCoord>
): number {
  return isValidLayout(origLayout) && isValidLayout(layout)
    ? origLayout.svgScale / layout.svgScale
    : 1
}

function zoomMatrix({ p, s }: Readonly<ZoomSync>): DOMMatrixReadOnly {
  return matrix()
    .translate(p.x, p.y)
    .scale(1 / s, 1 / s)
    .translate(-p.x, -p.y)
}

const zoomToScale = (zoomSync: Readonly<null | ZoomSync>): number =>
  zoomSync !== null && zoomSync.s > 0 && Number.isFinite(zoomSync.s)
    ? zoomSync.s
    : 1

const zoomToMatrix = (
  zoomSync: Readonly<null | ZoomSync>
): DOMMatrixReadOnly =>
  zoomSync !== null && zoomSync.s > 0 && Number.isFinite(zoomSync.s)
    ? zoomMatrix(zoomSync)
    : matrix()

const scrollToMatrix = (
  scroll: Readonly<VecVec>,
  currentScroll: Readonly<VecVec>
): DOMMatrixReadOnly => {
  const d = vecSub(currentScroll, scroll)
  // (current) dom scroll -> layout scroll
  return matrix().translate(-d.x, -d.y)
}

////

export function isMiniMapZoomed(
  origLayout: Readonly<LayoutCoord>,
  layout: Readonly<LayoutCoord>,
  zoomSync: Readonly<null | ZoomSync> = null
): boolean {
  const base = getLayoutZoom(origLayout, layout)
  const live = base * zoomToScale(zoomSync)
  return isValidZoom(base, live)
}

export function calcBaseMatrixCached(
  origLayout: Readonly<null | LayoutCoord>,
  layout: Readonly<LayoutCoord>
): DOMMatrixReadOnly {
  return origLayout === null
    ? baseMatrixAtom.get() // use cache
    : calcBaseMatrix(origLayout, layout)
}

export function calcBaseMatrix(
  origLayout: Readonly<LayoutCoord>,
  layout: Readonly<LayoutCoord>
): DOMMatrixReadOnly {
  if (!isValidLayout(origLayout) || !isValidLayout(layout)) {
    return matrix()
  }
  const mp = fromSvgToContainer(origLayout)
  const mq = fromSvgToContainer(layout)
  // zoomed container -> svg -> orig (non-zoomed) container
  return mp.multiply(mq.inverse())
}

function calcScrollMatrix(
  origLayout: Readonly<null | LayoutCoord>,
  layout: Readonly<LayoutCoord>,
  domScroll: Readonly<null | VecVec> = null
): DOMMatrixReadOnly {
  const t = calcBaseMatrixCached(origLayout, layout)
  return domScroll === null
    ? t
    : t.multiply(scrollToMatrix(layout.scroll, domScroll))
}

export function calcMiniMapMatrix(
  origLayout: Readonly<null | LayoutCoord>,
  layout: Readonly<LayoutCoord>,
  domScroll: Readonly<null | VecVec> = null,
  zoomSync: Readonly<null | ZoomSync> = null,
  scale: number = MINIMAP_SCALE
): DOMMatrixReadOnly {
  const base = calcScrollMatrix(origLayout, layout, domScroll)
  const live = base.multiply(zoomToMatrix(zoomSync))
  return scaleTranslation(live, scale)
}

export function calcMiniMapAnimMatrices(
  origLayout: Readonly<null | LayoutCoord>,
  layout: Readonly<LayoutCoord>,
  animation: Readonly<AnimationMatrix>,
  domScroll: Readonly<null | VecVec> = null,
  scale: number = MINIMAP_SCALE
): Readonly<{ p: DOMMatrixReadOnly; q: DOMMatrixReadOnly }> {
  const mp = calcScrollMatrix(origLayout, layout, domScroll)
  const t = animationMatrix(animation)
  const mq = mp.multiply(t.inverse())
  return {
    p: scaleTranslation(mp, scale),
    q: scaleTranslation(mq, scale),
  }
}
