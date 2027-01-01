/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-return-void */
import type { Zoom, ZoomSync } from '../../types/zoom'
import type { TouchCbs, Wheel } from './event-touch-types'

import { notifyCbs, notifyCbs0 } from '../cb'

export const touchCbs: TouchCbs = {
  multiStart: new Set(),
  multiEnd: new Set(),
  zoom: new Set(),
  zoomSync: new Set(),
  ctrl: new Set(),
  wheel: new Set(),
}

export const notifyTouch = {
  multiStart: (): void => notifyCbs0(touchCbs.multiStart),
  multiEnd: (args: Readonly<null | ZoomSync>): void =>
    notifyCbs(touchCbs.multiEnd, args),
  zoom: (args: Readonly<Zoom>): void => notifyCbs(touchCbs.zoom, args),
  zoomSync: (args: Readonly<null | ZoomSync>): void =>
    notifyCbs(touchCbs.zoomSync, args),
  ctrl: (on: boolean): void => notifyCbs(touchCbs.ctrl, on),
  wheel: (w: Readonly<Wheel>): void => notifyCbs(touchCbs.wheel, w),
}
