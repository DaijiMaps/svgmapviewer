/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */
import { createAtom, type Atom } from '@xstate/store'
import { type RefObject } from 'react'

import type { AnimationMatrix, CurrentScroll, ZoomSync } from '../../../types'
import { dommatrixreadonly as matrix } from '../../matrix/dommatrixreadonly'
import { useStyleRef } from '../../style/ref'
import { tag, tag2 } from '../../style/tag'
import { trunc2, trunc4 } from '../../utils'
import { vecVec, type VecVec } from '../../vec/prefixed'
import { currentScrollAtom } from '../scroll/scroll'
import { fromSvgToContainer, invertScrollOffset } from './coord'
import { layoutAtom, origLayoutAtom } from './layout'
import type { LayoutCoord } from './layout-types'

export const MINIMAP_SCALE = 0.25
const ZOOM_EPS = 1.001

const miniMapRefs: Map<string, HTMLElement> = new Map()
const miniMapFrameRefs: Map<string, HTMLElement> = new Map()
const domScrollAtom: Atom<null | VecVec> = createAtom<null | VecVec>(null)

function matrixToString4(m: DOMMatrixReadOnly): string {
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

function getLayoutZoom(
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
  return base > ZOOM_EPS || live > ZOOM_EPS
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

function applyMiniMapVisibility(visible: boolean): void {
  Array.from(miniMapRefs, ([, e]) => {
    tag2(e, 'opened', 'closed', visible)
  })
}

function applyMiniMapMatrix(m: DOMMatrixReadOnly): void {
  const s = matrixToString4(m)
  Array.from(miniMapFrameRefs, ([, e]) => {
    e.style.setProperty('--minimap-matrix', s)
  })
}

function syncCurrentMiniMap(): void {
  const origLayout = origLayoutAtom.get()
  const layout = layoutAtom.get()
  const domScroll = domScrollAtom.get()
  applyMiniMapVisibility(isMiniMapZoomed(origLayout, layout))
  applyMiniMapMatrix(calcMiniMapMatrix(origLayout, layout, domScroll))
}

export function useMiniMapStyleRef(
  ref: Readonly<RefObject<HTMLElement | null>>,
  name: string
): void {
  useStyleRef(miniMapRefs, ref, name)
}

export function useMiniMapFrameStyleRef(
  ref: Readonly<RefObject<HTMLElement | null>>,
  name: string
): void {
  useStyleRef(miniMapFrameRefs, ref, name)
}

export function updateMiniMapLayout(layout: Readonly<LayoutCoord>): void {
  domScrollAtom.set(null)
  const origLayout = origLayoutAtom.get()
  applyMiniMapVisibility(isMiniMapZoomed(origLayout, layout))
  applyMiniMapMatrix(calcMiniMapMatrix(origLayout, layout, null))
}

function updateMiniMapScroll(
  currentScroll: Readonly<null | CurrentScroll>
): void {
  const domScroll =
    currentScroll === null
      ? null
      : vecVec(currentScroll.scroll.x, currentScroll.scroll.y)
  domScrollAtom.set(domScroll)
  const origLayout = origLayoutAtom.get()
  const layout = layoutAtom.get()
  applyMiniMapMatrix(calcMiniMapMatrix(origLayout, layout, domScroll))
}

export function updateMiniMapZoomStart(
  targetLayout: Readonly<LayoutCoord>,
  animation: Readonly<null | AnimationMatrix>
): void {
  if (animation === null) return
  const origLayout = origLayoutAtom.get()
  const layout = layoutAtom.get()
  const currZoom = getLayoutZoom(origLayout, layout)
  const targetZoom = getLayoutZoom(origLayout, targetLayout)
  applyMiniMapVisibility(currZoom > ZOOM_EPS || targetZoom > ZOOM_EPS)
  const { p, q } = calcMiniMapAnimMatrices(
    origLayout,
    layout,
    animation,
    domScrollAtom.get()
  )
  const pstr = matrixToString4(p)
  const qstr = matrixToString4(q)
  Array.from(miniMapFrameRefs, ([, e]) => {
    const p = e.style.setProperty.bind(e.style)
    p('--minimap-p', pstr)
    p('--minimap-q', qstr)
    p('--minimap-matrix', qstr)
    tag(e, 'zooming', true)
  })
}

export function updateMiniMapZoomEnd(): void {
  Array.from(miniMapFrameRefs, ([, e]) => {
    const p = e.style.setProperty.bind(e.style)
    p('--minimap-p', null)
    p('--minimap-q', null)
    tag(e, 'zooming', false)
  })
  syncCurrentMiniMap()
}

export function updateMiniMapZoomSync(
  zoomSync: Readonly<null | ZoomSync>
): void {
  const origLayout = origLayoutAtom.get()
  const layout = layoutAtom.get()
  applyMiniMapVisibility(isMiniMapZoomed(origLayout, layout, zoomSync))
  applyMiniMapMatrix(
    calcMiniMapMatrix(origLayout, layout, domScrollAtom.get(), zoomSync)
  )
}

currentScrollAtom.subscribe(updateMiniMapScroll)
domScrollAtom.subscribe(() => syncCurrentMiniMap())
