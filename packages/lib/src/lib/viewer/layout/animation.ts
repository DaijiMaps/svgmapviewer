/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-return-void */

import { createAtom, type Atom } from '@xstate/store'

import type { Dir } from '../../../types/dir'
import type { AnimationMatrix } from '../../../types/zoom'

import { getConfig } from '../../../config'
import { boxCenter, boxScaleAt } from '../../box/prefixed'
import {
  dommatrixreadonly as matrix,
  dommatrixreadonlyTranslateOnly as matrixTranslateOnly,
  dommatrixreadonlyScaleAt as matrixScaleAt,
} from '../../matrix/dommatrixreadonly'
import { vecTransform, vecZero, type VecVec as Vec } from '../../vec/prefixed'
import {
  type Animation,
  type AnimationMove,
  type AnimationReq,
  type AnimationRotate,
  type AnimationZoom,
} from './animation-types'
import { fromSvgToContainer } from './coord'
import {
  relocLayout,
  resetLayout,
  rotateLayout,
  zoomLayout,
  type Layout,
} from './layout'

export function calcAnimation(
  req: null | AnimationReq,
  layout: Layout
): null | Animation {
  return req === null
    ? null
    : req.type === 'zoom'
      ? animationZoomDir(layout, req.z, req.p)
      : req.type === 'zoom.sync'
        ? animationZoom(layout, req.s, req.p)
        : req.type === 'home'
          ? animationHome(layout, resetLayout(layout))
          : //animationReq.type === 'rotate'
            animationRotate(layout, 90, req.p)
}

export function calcAnimationZoom(req: null | AnimationReq): number {
  const { zoomFactor } = getConfig()
  if (req === null) return 1
  if (req.type === 'zoom') return Math.pow(zoomFactor, req.z)
  if (req.type === 'zoom.sync') return req.s
  return 1
}

export function calcAnimationRotate(req: null | AnimationReq): number {
  return req === null || req.type !== 'rotate' ? 0 : req.deg
}

////

function animationMoveDone(
  layout: Layout,
  move: Readonly<AnimationMove>
): Layout {
  return relocLayout(layout, move.move)
}

////

export function animationZoomDir(layout: Layout, z: Dir, o: Vec): Animation {
  const s = zoomToScale(z)
  return animationZoom(layout, s, o)
}

export function animationZoom(layout: Layout, s: number, o: Vec): Animation {
  // container -> svg
  const osvg = vecTransform(o, fromSvgToContainer(layout).inverse())
  const to = matrix().scale(s, s)
  const zoom: AnimationZoom = {
    type: 'Zoom',
    svg: boxScaleAt(layout.svg, 1 / s, osvg.x, osvg.y),
    svgScale: (layout.svgScale * 1) / s,
    q: { from: matrix(), to, origin: o },
  }
  return zoom
}

export function animationHome(layout: Layout, nextLayout: Layout): Animation {
  const osvg = boxCenter(nextLayout.config.inner)
  const msvg = fromSvgToContainer(layout)
  // svg -> container
  const o = vecTransform(osvg, msvg)

  const s = nextLayout.svgScale / layout.svgScale

  const c = boxCenter(layout.container)

  const to = matrixTranslateOnly(c.x - o.x, c.y - o.y).multiply(
    matrixScaleAt(1 / s, 1 / s, o.x, o.y)
  )

  const zoom: AnimationZoom = {
    type: 'Zoom',
    svg: nextLayout.svg,
    svgScale: nextLayout.svgScale,
    q: { from: matrix(), to, origin: null },
  }

  return zoom
}

function animationZoomDone(
  layout: Layout,
  zoom: Readonly<AnimationZoom>
): Layout {
  return zoomLayout(layout, zoom.svg, zoom.svgScale)
}

////

export function animationRotate(
  _layout: Layout,
  deg: number,
  o: Vec
): Animation {
  const to = matrix().rotate(deg)

  const rotate: AnimationRotate = {
    type: 'Rotate',
    deg,
    q: { from: matrix(), to, origin: o },
  }

  return rotate
}

function animationRotateDone(
  layout: Layout,
  rotate: Readonly<AnimationRotate>
): Layout {
  return rotateLayout(layout, rotate.deg)
}

////

export function animationDone(layout: Layout, a: null | Animation): Layout {
  return a === null
    ? layout
    : a.type === 'Move'
      ? animationMoveDone(layout, a)
      : a.type === 'Zoom'
        ? animationZoomDone(layout, a)
        : animationRotateDone(layout, a)
}

function zoomToScale(z: Dir): number {
  return Math.pow(getConfig().zoomFactor, z)
}

////

export function animationMatrix({
  origin,
  to,
}: Readonly<AnimationMatrix>): DOMMatrixReadOnly {
  const o = origin ?? vecZero
  return matrix().translate(o.x, o.y).multiply(to).translate(-o.x, -o.y)
}

////

export const zoomingAtom: Atom<boolean> = createAtom<boolean>(false)

export const getZooming = (): boolean => zoomingAtom.get()

export const setZooming = (zooming: boolean): void =>
  zoomingAtom.set(() => zooming)
