/* eslint-disable functional/no-return-void */
/* eslint-disable functional/no-mixed-types */
import type { VecVec } from '../lib/vec/prefixed'

interface UiEvBase<E = EventTarget | null> {
  readonly currentTarget: E
  readonly timeStamp: number
  readonly stopPropagation: () => void
  readonly preventDefault: () => void
}

export type UiEvWheel = UiEvBase

export type UiEvAnimationEnd = UiEvBase

export interface UiEvScroll {
  readonly timeStamp: number
  readonly scrollLeft: number
  readonly scrollTop: number
  readonly scrollWidth: number
  readonly scrollHeight: number
  readonly clientWidth: number
  readonly clientHeight: number
}

export type UiEvTouchPoint = VecVec & {
  readonly id: number
}

export type UiEvTouchList = readonly Readonly<UiEvTouchPoint>[]

export interface UiEvTouch extends UiEvBase {
  readonly touches: UiEvTouchList
  readonly changedTouches: UiEvTouchList
  readonly size: number
  readonly cursor: null | VecVec
  readonly dist: null | number
}

export interface UiEvMouse extends UiEvBase {
  readonly pageX: number
  readonly pageY: number
}
