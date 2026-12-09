/* eslint-disable functional/immutable-data */
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */
import { createAtom, type Atom } from '@xstate/store'
import { type RefObject } from 'react'

import type {
  AnimationMatrix,
  SvgMapViewerConfig,
  UiEvScroll,
  ZoomSync,
} from '../../../types'
import { globalCbs } from '../../event/event-global'
import { useStyleRef } from '../../style/ref'
import { tag, tag2 } from '../../style/tag'
import { vecVec, type VecVec } from '../../vec/prefixed'
import { currentScrollAtom } from '../scroll/scroll'
import { layoutAtom, origLayoutAtom } from './layout'
import type { LayoutCoord } from './layout-types'
import {
  calcMiniMapAnimMatrices,
  calcMiniMapMatrix,
  getLayoutZoom,
  isMiniMapZoomed,
  isValidZoom,
  baseMatrixAtom,
  matrixToString4,
  MINIMAP_SCALE,
  calcBaseMatrixCached,
  MINIMAP_ZOOM_EPS,
  MINIMAP_FRAME_STROKE_WIDTH,
} from './minimap'

const miniMapRefs: Map<string, HTMLElement> = new Map()
const miniMapFrameRefs: Map<string, HTMLElement> = new Map()
const miniMapFramePathRefs = new Map<string, SVGPathElement>()
const domScrollAtom: Atom<null | VecVec> = createAtom(null)
export const miniMapScaleAtom: Atom<number> = createAtom(MINIMAP_SCALE)
export const miniMapZoomEpsAtom: Atom<number> = createAtom(MINIMAP_ZOOM_EPS)
export const miniMapFrameStrokeWidthAtom: Atom<number> = createAtom(
  MINIMAP_FRAME_STROKE_WIDTH
)

////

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
  Array.from(miniMapFramePathRefs, ([, e]) => {
    e.style.setProperty('--minimap-s', `${m.a}`)
  })
}

function syncCurrentMiniMap(): void {
  const origLayout = origLayoutAtom.get()
  const layout = layoutAtom.get()
  const domScroll = domScrollAtom.get()
  const z = isMiniMapZoomed(origLayout, layout)
  const m = calcMiniMapMatrix(
    null, // use cache
    layout,
    domScroll,
    null,
    miniMapScaleAtom.get()
  )
  applyMiniMapVisibility(z)
  applyMiniMapMatrix(m)
}

////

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

export function useMiniMapFramePathStyleRef<E extends SVGPathElement>(
  ref: Readonly<RefObject<E | null>>,
  name: string
): void {
  useStyleRef(miniMapFramePathRefs, ref, name)
}

export function updateMiniMapLayout(layout: Readonly<LayoutCoord>): void {
  domScrollAtom.set(null)
  const origLayout = origLayoutAtom.get()
  const z = isMiniMapZoomed(origLayout, layout)
  const m = calcMiniMapMatrix(
    null, // use cache
    layout,
    null,
    null,
    miniMapScaleAtom.get()
  )
  applyMiniMapVisibility(z)
  applyMiniMapMatrix(m)
}

function updateMiniMapScroll(scr: Readonly<null | UiEvScroll>): void {
  const domScroll = scr === null ? null : vecVec(scr.scrollLeft, scr.scrollTop)
  domScrollAtom.set(domScroll)
  const layout = layoutAtom.get()
  const m = calcMiniMapMatrix(
    null, // use cache
    layout,
    domScroll,
    null,
    miniMapScaleAtom.get()
  )
  applyMiniMapMatrix(m)
}

export function updateMiniMapZoomStart(
  targetLayout: Readonly<LayoutCoord>,
  animation: Readonly<null | AnimationMatrix>
): void {
  if (animation === null) return
  const origLayout = origLayoutAtom.get()
  const layout = layoutAtom.get()
  const { p, q } = calcMiniMapAnimMatrices(
    null, // use cache
    layout,
    animation,
    domScrollAtom.get(),
    miniMapScaleAtom.get()
  )
  const pstr = matrixToString4(p)
  const qstr = matrixToString4(q)
  Array.from(miniMapFrameRefs, ([, e]) => {
    const P = e.style.setProperty.bind(e.style)
    P('--minimap-p', pstr)
    P('--minimap-q', qstr)
    P('--minimap-matrix', qstr)
    tag(e, 'zooming', true)
  })
  Array.from(miniMapFramePathRefs, ([, e]) => {
    const P = e.style.setProperty.bind(e.style)
    P('--minimap-s-p', `${p.a}`)
    P('--minimap-s-q', `${q.a}`)
    P('--minimap-s', `${q.a}`)
  })
  const zp = getLayoutZoom(origLayout, layout)
  const zq = getLayoutZoom(origLayout, targetLayout)
  const v = isValidZoom(zp, zq)
  applyMiniMapVisibility(v)
}

export function updateMiniMapZoomEnd(): void {
  Array.from(miniMapFrameRefs, ([, e]) => {
    const P = e.style.setProperty.bind(e.style)
    P('--minimap-p', null)
    P('--minimap-q', null)
    tag(e, 'zooming', false)
  })
  Array.from(miniMapFramePathRefs, ([, e]) => {
    const P = e.style.setProperty.bind(e.style)
    P('--minimap-s-p', null)
    P('--minimap-s-q', null)
  })
  syncCurrentMiniMap()
}

export function updateMiniMapZoomSync(
  zoomSync: Readonly<null | ZoomSync>
): void {
  const origLayout = origLayoutAtom.get()
  const layout = layoutAtom.get()
  const z = isMiniMapZoomed(origLayout, layout, zoomSync)
  const m = calcMiniMapMatrix(
    null, // use cache
    layout,
    domScrollAtom.get(),
    zoomSync,
    miniMapScaleAtom.get()
  )
  applyMiniMapVisibility(z)
  applyMiniMapMatrix(m)
}

export function minimapCbsStart(): void {
  globalCbs.init.add((cfg: Readonly<SvgMapViewerConfig>) => {
    if (!(cfg?.uiConfig?.showMiniMap ?? false)) return
    currentScrollAtom.subscribe(updateMiniMapScroll)
    domScrollAtom.subscribe(syncCurrentMiniMap)
    miniMapScaleAtom.set((prev) => {
      const v = cfg?.uiConfig?.miniMap?.scale
      return v === undefined ? prev : v
    })
    miniMapZoomEpsAtom.set((prev) => {
      const v = cfg?.uiConfig?.miniMap?.zoomEps
      return v === undefined ? prev : v
    })
    miniMapFrameStrokeWidthAtom.set((prev) => {
      const v = cfg?.uiConfig?.miniMap?.frameStrokeWidth
      return v === undefined ? prev : v
    })
    layoutAtom.subscribe((layout: Readonly<LayoutCoord>) => {
      const origLayout = origLayoutAtom.get()
      const t = calcBaseMatrixCached(origLayout, layout)
      baseMatrixAtom.set(t)
    })
  })
}
