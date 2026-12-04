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

import { notifyAction } from './event/event-action'
import { vecVec, type VecVec } from './vec/prefixed'
import { wheeleventmaskAtom } from './viewer/viewer-xstate'

export function useOnWheel(
  ref: Readonly<RefObject<HTMLDivElement | null>>
): void {
  useEffect(() => {
    const e = ref.current
    if (!e) {
      return
    }
    e.addEventListener('wheel', onwheel)
    return () => {
      e.removeEventListener('wheel', onwheel)
    }
  }, [ref])
}

function onwheel(ev: Readonly<WheelEvent | React.WheelEvent>): void {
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

////

export function useWheelZoomHandler(
  ref: Readonly<RefObject<null | HTMLDivElement>>
): void {
  useEffect(() => {
    const e = ref.current
    if (!e) {
      return
    }
    e.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      e.removeEventListener('wheel', handleWheel)
    }
  }, [ref])
}

function handleWheel(ev: Readonly<WheelEvent>): void {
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
