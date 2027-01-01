/* eslint-disable functional/no-return-void */
import type { Scroll } from '../../types/scroll'
import type { UiEvScroll } from '../../types/ui-event'
import type { BoxBox } from '../box/prefixed'
import type { Cb } from '../cb'

export type ScrollCb = (scroll: Readonly<Scroll>) => void
export type ScrollBusyCb = (busy: Readonly<boolean>) => void
export type ScrollEventCb = (ev: Readonly<UiEvScroll>) => void
export type ScrollPosCb = (pos: Readonly<BoxBox>) => void

export interface ScrollCbs {
  readonly eventTick: Set<ScrollEventCb>
  readonly eventExpire: Set<Cb>
  readonly busy: Set<ScrollBusyCb>
  readonly get: Set<Cb>
  readonly getDone: Set<ScrollCb>
  readonly sync: Set<ScrollPosCb>
  readonly syncSync: Set<ScrollPosCb>
  readonly syncSyncDone: Set<ScrollCb>
}
