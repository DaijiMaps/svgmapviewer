import type { Zoom } from '../../types/zoom'
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-return-void */
import type { ActionCbs } from './event-action-types'

import { notifyCbs, notifyCbs0 } from '../cb'

export const actionCbs: ActionCbs = {
  zoom: new Set(),
  rotate: new Set(),
  reset: new Set(),
  recenter: new Set(),
  fullscreen: new Set(),
  position: new Set(),
}

export const notifyAction = {
  zoom: (args: Readonly<Zoom>): void => notifyCbs(actionCbs.zoom, args),
  rotate: (): void => notifyCbs0(actionCbs.rotate),
  reset: (): void => notifyCbs0(actionCbs.reset),
  recenter: (): void => notifyCbs0(actionCbs.recenter),
  fullscreen: (): void => notifyCbs0(actionCbs.fullscreen),
  position: (): void => notifyCbs0(actionCbs.position),
}
