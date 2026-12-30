import type { Zoom, ZoomSync } from '../../types/zoom'
import type { Cb, Cb1 } from '../cb'
import type { VecVec } from '../vec/prefixed'

export interface Wheel {
  p: VecVec
  dy: number
}

export type TouchMultiEndCb = Cb1<null | ZoomSync>
export type TouchZoomCb = Cb1<Zoom>
export type TouchZoomSyncCb = Cb1<null | ZoomSync>
export type CtrlCb = Cb1<boolean>
export type WheelCb = Cb1<Wheel>

export interface TouchCbs {
  readonly multiStart: Set<Cb>
  readonly multiEnd: Set<TouchMultiEndCb>
  readonly zoom: Set<TouchZoomCb>
  readonly zoomSync: Set<TouchZoomSyncCb>
  readonly ctrl: Set<CtrlCb>
  readonly wheel: Set<WheelCb>
}
