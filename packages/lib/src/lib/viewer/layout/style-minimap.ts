/* eslint-disable functional/immutable-data */
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */
import { createAtom, type Atom } from '@xstate/store'
import { type RefObject } from 'react'

import { configAtom } from '../../../config'
import type {
  AnimationMatrix,
  CurrentScroll,
  SvgMapViewerConfig,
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
} from './minimap'

const miniMapRefs: Map<string, HTMLElement> = new Map()
const miniMapFrameRefs: Map<string, HTMLElement> = new Map()
const domScrollAtom: Atom<null | VecVec> = createAtom(null)
export const miniMapScaleAtom: Atom<number> = createAtom(MINIMAP_SCALE)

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

function updateMiniMapScroll(
  currentScroll: Readonly<null | CurrentScroll>
): void {
  const domScroll =
    currentScroll === null
      ? null
      : vecVec(currentScroll.scroll.x, currentScroll.scroll.y)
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
    const p = e.style.setProperty.bind(e.style)
    p('--minimap-p', pstr)
    p('--minimap-q', qstr)
    p('--minimap-matrix', qstr)
    tag(e, 'zooming', true)
  })
  const zp = getLayoutZoom(origLayout, layout)
  const zq = getLayoutZoom(origLayout, targetLayout)
  const v = isValidZoom(zp, zq)
  applyMiniMapVisibility(v)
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
    configAtom.subscribe((cfg) =>
      miniMapScaleAtom.set(cfg?.uiConfig?.miniMap?.scale ?? MINIMAP_SCALE)
    )
    layoutAtom.subscribe((layout: Readonly<LayoutCoord>) => {
      const origLayout = origLayoutAtom.get()
      const t = calcBaseMatrixCached(origLayout, layout)
      baseMatrixAtom.set(t)
    })
  })
}
