/* eslint-disable functional/immutable-data */
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */
import { createAtom, type Atom } from '@xstate/store'
import { type RefObject } from 'react'

import type { SvgMapViewerConfig } from '../../../types'
import type { UiEvScroll } from '../../../types/ui-event'
import type { AnimationMatrix, ZoomSync } from '../../../types/zoom'
import type { LayoutCoord } from './layout-types'

import { globalCbs } from '../../event/event-global'
import { useStyleRef } from '../../style/ref'
import { tag, tag2 } from '../../style/tag'
import { vecVec, type VecVec } from '../../vec/prefixed'
import { currentScrollAtom } from '../scroll/scroll'
import { viewerModeAtom } from '../viewer-mode'
import { scrollToOffset } from './coord'
import { layoutAtom, origLayoutAtom } from './layout'
import {
  calcMiniMapAnimMatrices,
  calcMiniMapMatrix,
  getLayoutZoom,
  isMiniMapZoomed,
  isValidZoom,
  baseMatrixAtom,
  matrixToString4,
  miniMapScaleAtom,
  miniMapZoomEpsAtom,
  miniMapFrameStrokeWidthAtom,
  calcBaseMatrix,
  scrollMatrixAtom,
} from './minimap'

const miniMapRefs: Map<string, HTMLElement> = new Map()
const miniMapAreaRefs: Map<string, HTMLElement> = new Map()
const miniMapFrameRefs: Map<string, HTMLElement> = new Map()
const miniMapFramePathRefs = new Map<string, SVGPathElement>()
const domScrollAtom: Atom<null | VecVec> = createAtom(null) // container -> scroll

function updateDomScroll(scr: Readonly<null | UiEvScroll>): null | VecVec {
  const domScroll =
    scr === null ? null : scrollToOffset(vecVec(scr.scrollLeft, scr.scrollTop))
  domScrollAtom.set(domScroll)
  return domScroll
}

////

function applyMiniMapVisibility(visible: boolean): void {
  const mode = viewerModeAtom.get()
  miniMapRefs.forEach((e) => {
    tag2(e, 'opened', 'closed', visible)
    tag(e, 'touching', mode === 'touching')
  })
}

function applyMiniMapMatrix(
  container: DOMMatrixReadOnly,
  scroll: null | DOMMatrixReadOnly
): void {
  const cstr = matrixToString4(container)
  const sstr = scroll === null ? null : matrixToString4(scroll)
  miniMapFrameRefs.forEach((e) => {
    e.style.setProperty('--minimap-container-matrix', cstr)
    e.style.setProperty('--minimap-scroll-matrix', sstr)
  })
  miniMapFramePathRefs.forEach((e) => {
    e.style.setProperty('--minimap-container-s', `${container.a}`)
  })
}

function syncCurrentMiniMap(): void {
  const origLayout = origLayoutAtom.get()
  const layout = layoutAtom.get()
  const domScroll = domScrollAtom.get()
  const z = isMiniMapZoomed(origLayout, layout)
  const container = calcMiniMapMatrix(
    null, // use cache
    layout,
    domScroll,
    null,
    miniMapScaleAtom.get()
  )
  const scroll = scrollMatrixAtom.get()
  applyMiniMapVisibility(z)
  applyMiniMapMatrix(container, scroll)
}

////

export function useMiniMapStyleRef(
  ref: Readonly<RefObject<HTMLElement | null>>,
  name: string
): void {
  useStyleRef(miniMapRefs, ref, name)
}

export function useMiniMapAreaStyleRef(
  ref: Readonly<RefObject<HTMLElement | null>>,
  name: string
): void {
  useStyleRef(miniMapAreaRefs, ref, name)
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
  const container = calcMiniMapMatrix(
    null, // use cache
    layout,
    null,
    null,
    miniMapScaleAtom.get()
  )
  const scroll = scrollMatrixAtom.get()
  applyMiniMapVisibility(z)
  applyMiniMapMatrix(container, scroll)
}

function updateMiniMapScroll(domScroll: Readonly<null | VecVec>): void {
  const layout = layoutAtom.get()
  const container = calcMiniMapMatrix(
    null, // use cache
    layout,
    domScroll,
    null,
    miniMapScaleAtom.get()
  )
  const scroll = scrollMatrixAtom.get()
  applyMiniMapMatrix(container, scroll)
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
  miniMapFrameRefs.forEach((e) => {
    const P = e.style.setProperty.bind(e.style)
    P('--minimap-container-matrix-p', pstr)
    P('--minimap-container-matrix-q', qstr)
    P('--minimap-container-matrix', qstr)
    tag(e, 'zooming', true)
  })
  miniMapFramePathRefs.forEach((e) => {
    const P = e.style.setProperty.bind(e.style)
    P('--minimap-container-s-p', `${p.a}`)
    P('--minimap-container-s-q', `${q.a}`)
    P('--minimap-container-s', `${q.a}`)
  })
  const zp = getLayoutZoom(origLayout, layout)
  const zq = getLayoutZoom(origLayout, targetLayout)
  const v = isValidZoom(zp, zq)
  applyMiniMapVisibility(v)
}

export function updateMiniMapZoomEnd(): void {
  miniMapFrameRefs.forEach((e) => {
    const P = e.style.setProperty.bind(e.style)
    P('--minimap-container-matrix-p', null)
    P('--minimap-container-matrix-q', null)
    tag(e, 'zooming', false)
  })
  miniMapFramePathRefs.forEach((e) => {
    const P = e.style.setProperty.bind(e.style)
    P('--minimap-container-s-p', null)
    P('--minimap-container-s-q', null)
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
  applyMiniMapMatrix(m, null)
}

export function minimapCbsStart(): void {
  globalCbs.init.add((cfg: Readonly<SvgMapViewerConfig>) => {
    if (!(cfg?.uiConfig?.showMiniMap ?? false)) return
    currentScrollAtom.subscribe((scr) =>
      updateMiniMapScroll(updateDomScroll(scr))
    )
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
      const b = calcBaseMatrix(origLayout, layout)
      baseMatrixAtom.set(b)
      const s = calcMiniMapMatrix(
        null, // use cache
        layout,
        vecVec(0, 0),
        null,
        miniMapScaleAtom.get()
      )
      scrollMatrixAtom.set(s)
    })
  })
}
