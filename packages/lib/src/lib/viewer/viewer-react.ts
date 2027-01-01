import type { SvgMapViewerConfig } from '../../types'
import type {
  UiEvAnimationEnd,
  UiEvMouse,
  UiEvScroll,
} from '../../types/ui-event'

import { setConfigOps } from '../../config'
import { notifyScroll } from '../event/event-scroll'
import { touchLockAtom } from './touch/touch-xstate'
import { viewerModeAtom } from './viewer-mode'
import {
  clickeventmaskAtom,
  viewerSend,
  viewerSendEvent,
} from './viewer-xstate'

export function sendClick(ev: Readonly<UiEvMouse>): void {
  if (
    clickeventmaskAtom.get() ||
    viewerModeAtom.get() !== 'panning' ||
    touchLockAtom.get()
  ) {
    return
  }
  viewerSend({ type: 'SEARCH', pos: { x: ev.pageX, y: ev.pageY } })
}
export function sendScroll(ev: Readonly<UiEvScroll>): void {
  if (ev === null) return
  notifyScroll.eventTick(ev)
}
export function sendAnimationEnd(ev: Readonly<UiEvAnimationEnd>): void {
  viewerSendEvent({
    type: 'ANIMATION.END',
    ev,
  })
}

////

function isContainerRendered(): boolean {
  return document.querySelector('.container') !== null
}

export function configIsContainerRendered(
  cfg: Readonly<SvgMapViewerConfig>
): SvgMapViewerConfig {
  setConfigOps({ isContainerRendered })
  return cfg
}
