import type { UiEvScroll } from '../../types/ui-event'
import type { AnimationMatrix } from '../../types/zoom'

import { type Range } from '../../types/range'
import { type DistanceRadius } from '../distance-types'
import { type VecVec } from '../vec/prefixed'
import { type Layout, type LayoutCoord } from '../viewer/layout/layout'

export type LayoutEvent = {
  type: 'STYLE.LAYOUT'
  layout: Layout
  rendered: boolean
}
export type ZoomEvent = { type: 'STYLE.ZOOM'; zoom: number }
export type ScrollEvent = { type: 'STYLE.SCROLL'; currentScroll: UiEvScroll } // p == pscroll
export type AnimationEvent = {
  type: 'STYLE.ANIMATION'
  animation: null | AnimationMatrix
  layout: Readonly<LayoutCoord>
} // null to stop animation
export type AnimationEndEvent = { type: 'STYLE.ANIMATION.END' } // null to stop animation
export type LayoutDoneEvent = { type: 'LAYOUT.DONE'; rendered: boolean } // internal
export type StyleEvent =
  | LayoutEvent
  | ZoomEvent
  | ScrollEvent
  | AnimationEvent
  | AnimationEndEvent
  | LayoutDoneEvent

export interface StyleContext {
  rendered: boolean
  appearing: boolean
  shown: boolean
  layout: Layout
  zoom: number
  svgMatrix: DOMMatrixReadOnly
  geoMatrix: DOMMatrixReadOnly
  geoPoint: VecVec
  distanceRadius: DistanceRadius
  geoRange: Range
}
