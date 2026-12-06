/* eslint-disable functional/no-conditional-statements */
/* eslint-disable functional/no-return-void */
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */

// XXX
// XXX
// XXX - prevent wheel events from propagating
// XXX - if detail content is short & is NOT scrollable, overscroll-behavior does NOT work
// XXX - we cannot make container unscrollable, because it is VERY expensive
// XXX
// XXX

import { useEffect, type RefObject } from 'react'

import { notifyAction } from '../../event/event-action'
import { notifyTouch } from '../../event/event-touch'
import { vecVec, type VecVec } from '../../vec/prefixed'
import { floorsSend } from '../floors/floors-xstate'
import { fastZoomAtom } from '../viewer-mode'
import { wheeleventmaskAtom } from '../viewer-xstate'

type H = (ev: Readonly<WheelEvent | React.WheelEvent>) => void

export function useWheelHandler(
  ref: Readonly<RefObject<HTMLDivElement | null>>,
  h: H
): void {
  useEffect(() => {
    const e = ref.current
    if (!e) {
      return
    }
    e.addEventListener('wheel', h, { passive: false })
    return () => {
      e.removeEventListener('wheel', h)
    }
  }, [ref, h])
}

export function handleWheelOverscroll(
  ev: Readonly<WheelEvent | React.WheelEvent>
): void {
  const e = ev.currentTarget
  if (
    wheeleventmaskAtom.get() &&
    e instanceof HTMLDivElement &&
    e.scrollWidth === e.clientWidth &&
    e.scrollHeight === e.clientHeight
  ) {
    ev.preventDefault()
  }
}

/** Handle Ctrl+Wheel */
export function handleWheelZoom(
  ev: Readonly<WheelEvent | React.WheelEvent>
): void {
  if (!ev.ctrlKey) return
  if (ev.deltaX !== 0) {
    floorsSend({ type: ev.deltaX > 0 ? 'LEVEL.DOWN' : 'LEVEL.UP' })
    ev.preventDefault()
  }
  if (ev.deltaY !== 0) {
    const p: VecVec = vecVec(ev.clientX, ev.clientY)
    if (fastZoomAtom.get()) {
      notifyTouch.wheel({ p, dy: ev.deltaY })
    } else {
      notifyAction.zoom({ p, z: ev.deltaY > 0 ? -1 : 1 })
    }
    ev.preventDefault()
  }
}

////

const K = 0.001 // XXX

export function scaleByDy(s: number, dy: number): null | number {
  return s * Math.exp(-K * dy)
}
