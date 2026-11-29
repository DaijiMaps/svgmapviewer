import type { UiEvScroll } from '../../types'
import { notifyScroll } from '../event/event-scroll'
import { busyScroll } from './scroll/scroll'
import { touchLock } from './touch/touch-xstate'
import { viewerMode } from './viewer-mode'
import {
  clickeventmaskAtom,
  viewerSend,
  viewerSendEvent,
} from './viewer-xstate'

export function sendClick(ev: React.MouseEvent<HTMLDivElement>): void {
  if (
    clickeventmaskAtom.get() ||
    viewerMode.get() !== 'panning' ||
    touchLock.get()
  ) {
    return
  }
  viewerSend({ type: 'SEARCH', pos: { x: ev.pageX, y: ev.pageY } })
}
export function sendScroll(ev: Readonly<UiEvScroll>): void {
  if (ev === null) return
  busyScroll()
  notifyScroll.eventTick(ev)
}
export function sendAnimationEnd(
  ev: React.AnimationEvent<HTMLDivElement>
): void {
  viewerSendEvent({
    type: 'ANIMATION.END',
    ev,
  })
}
