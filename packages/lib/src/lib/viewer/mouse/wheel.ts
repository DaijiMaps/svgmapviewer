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
import { vecVec, type VecVec } from '../../vec/prefixed'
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

export function handleWheelZoom(
  ev: Readonly<WheelEvent | React.WheelEvent>
): void {
  /** Handle Ctrl+Wheel as zoom */
  if (ev.ctrlKey && ev.deltaY !== 0) {
    const p: VecVec = vecVec(ev.clientX, ev.clientY)
    if (ev.deltaY > 0) {
      notifyAction.zoom({ p, z: -1 })
    } else {
      notifyAction.zoom({ p, z: 1 })
    }
    ev.preventDefault()
  }
}
