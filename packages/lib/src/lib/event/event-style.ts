/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-return-void */
import type { ResizeInfo } from '../../types/resize'
import type { ZoomInfo, ZoomSync } from '../../types/zoom'
import type { ViewerMode } from '../viewer/viewer-types'
import type { StyleCbs } from './event-style-types'

import { notifyCbs, notifyCbs0 } from '../cb'

export const styleCbs: StyleCbs = {
  resize: new Set(),
  layout: new Set(),
  zoom: new Set(),
  zoomSync: new Set(),
  animationEnd: new Set(),
  mode: new Set(),
}

export const notifyStyle = {
  resize: (resize: Readonly<ResizeInfo>): void =>
    notifyCbs(styleCbs.resize, resize),
  layout: (resize: Readonly<ResizeInfo>): void =>
    notifyCbs(styleCbs.layout, resize),
  zoom: (zoom: Readonly<ZoomInfo>): void => notifyCbs(styleCbs.zoom, zoom),
  zoomSync: (zoom: Readonly<null | ZoomSync>): void =>
    notifyCbs(styleCbs.zoomSync, zoom),
  animationEnd: (): void => notifyCbs0(styleCbs.animationEnd),
  mode: (mode: ViewerMode): void => notifyCbs(styleCbs.mode, mode),
}
