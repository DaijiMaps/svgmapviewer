import type { Zoom } from '../../types/zoom'
import type { Cb, Cb1 } from '../cb'

export type ZoomCb = Cb1<Zoom>

export interface ActionCbs {
  readonly zoom: Set<ZoomCb>
  readonly reset: Set<Cb>
  readonly recenter: Set<Cb>
  readonly rotate: Set<Cb>
  readonly position: Set<Cb>
  readonly fullscreen: Set<Cb>
}

export type ViewerActionType =
  'ZOOM.IN' | 'ZOOM.OUT' | 'RESET' | 'RECENTER' | 'ROTATE'

export type ViewerAction = { readonly type: ViewerActionType }
