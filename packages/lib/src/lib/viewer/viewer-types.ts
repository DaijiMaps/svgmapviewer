import type { UiEvAnimationEnd } from '../../types/ui-event'

import {
  type SearchData,
  type SearchSvgReq,
  type SearchRes,
} from '../../types/search'
import {
  type Zoom,
  type ZoomInfo,
  type AnimationMatrix,
  type ZoomSync,
} from '../../types/zoom'
import { type BoxBox } from '../box/prefixed'
import { type VecVec as Vec } from '../vec/prefixed'
import { type Animation, type AnimationReq } from './layout/animation-types'
import { type Layout } from './layout/layout'

export const EXPAND_PANNING = 9

//// mode

export type ViewerModePanning = 'panning'
export type ViewerModeTouching = 'touching'
export type ViewerModeLocked = 'locked'
export type ViewerMode =
  ViewerModePanning | ViewerModeTouching | ViewerModeLocked

export type Sync = {
  p?: null | Vec
}

//// context

export type ViewerContext = {
  readonly rendered: boolean
  readonly origLayout: Layout
  readonly prevLayout: null | Layout
  readonly layout: Layout
  readonly cursor: Vec
  readonly zoom: number
  readonly rotate: number
  readonly animationReq: null | AnimationReq
  readonly animation: null | Animation
  readonly syncReq: null | Sync
}

//// external event (request)

export type ResizeRequest = { type: 'RESIZE'; layout: Layout; force: boolean }
export type SwitchRequest = { type: 'SWITCH'; fidx: number }
export type SwitchDoneRequest = { type: 'SWITCH.DONE' }
export type HomeRequest = { type: 'HOME' }
export type RotateRequest = { type: 'ROTATE' }
export type RecenterRequest = { type: 'RECENTER' }
export type RenderedRequest = { type: 'RENDERED' }
export type AnimationEndRequest = { type: 'ANIMATION.END' }
export type ScrollGetDoneRequest = { type: 'SCROLL.GET.DONE'; scroll: BoxBox }
export type ScrollSyncsyncDoneRequest = {
  type: 'SCROLL.SYNCSYNC.DONE'
  scroll: BoxBox
}
export type ScrollRequest_ = { type: 'SCROLL'; busy: boolean }
export type TouchRequest = { type: 'TOUCH'; p?: Vec }
export type TouchEndRequest = { type: 'TOUCH.END'; zoomSync: null | ZoomSync }
export type ZoomRequest = { type: 'ZOOM' } & Zoom
export type ZoomSyncRequest = { type: 'ZOOM.SYNC'; zoomSync: null | ZoomSync }
export type SearchRequest = { type: 'SEARCH'; pos: Vec }
export type SearchEnd = { type: 'SEARCH.END'; res: Readonly<null | SearchRes> }
export type ViewerRequest =
  | ResizeRequest
  | HomeRequest
  | SwitchRequest
  | SwitchDoneRequest
  | RotateRequest
  | RecenterRequest
  | RenderedRequest
  | ScrollGetDoneRequest
  | ScrollSyncsyncDoneRequest
  | ScrollRequest_
  | TouchRequest
  | TouchEndRequest
  | ZoomRequest
  | ZoomSyncRequest
  | SearchRequest
  | SearchEnd

//// internal message (raise)

export type ViewerMessage = { type: 'SEARCH.DONE' }

//// UI event

export type UIEventAnimationEnd = {
  type: 'ANIMATION.END'
  ev?: Readonly<UiEvAnimationEnd>
}

export type ReactUIEvent = UIEventAnimationEnd //| UIEventScroll

export type UIEvent = ReactUIEvent

//// all event

export type ViewerEvent = ViewerRequest | ViewerMessage | UIEvent

//// emitted

export type SearchEmitted = { type: 'SEARCH.START'; req: SearchSvgReq }
export type SearchEndDoneEmitted = {
  type: 'SEARCH.END.DONE'
  res: null | SearchData
}
export type ZoomStartEmitted = {
  type: 'ZOOM.START'
  q: null | AnimationMatrix
} & ZoomInfo
export type ZoomEndEmitted = {
  type: 'ZOOM.END'
  q: null | AnimationMatrix
  layout: Layout
  zoom: number
}
export type ZoomSyncEmitted = {
  type: 'ZOOM.SYNC'
  zoomSync: null | ZoomSync
}

export type SyncLayoutEmitted = {
  type: 'SYNC.LAYOUT'
  layout: Readonly<Layout>
  force: boolean
}

export type ScrollSyncEmitted = { type: 'SCROLL.SYNC'; pos: Readonly<BoxBox> }
export type ScrollSyncSyncEmitted = {
  type: 'SCROLL.SYNCSYNC'
  pos: Readonly<BoxBox>
}
export type ScrollGetEmitted = { type: 'SCROLL.GET' }

export type ViewerEmitted =
  | SearchEmitted
  | SearchEndDoneEmitted
  | ZoomStartEmitted
  | ZoomEndEmitted
  | ZoomSyncEmitted
  | SwitchRequest
  | SwitchDoneRequest
  | SyncLayoutEmitted
  | ScrollSyncEmitted
  | ScrollSyncSyncEmitted
  | ScrollGetEmitted
