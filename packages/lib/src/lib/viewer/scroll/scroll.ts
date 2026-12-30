/* eslint-disable functional/no-return-void */
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/immutable-data */
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-conditional-statements */
import { createAtom, type Atom } from '@xstate/store'

import { type UiEvScroll } from '../../../types/ui-event'
import { type BoxBox } from '../../box/prefixed'
import { scrollToOffset } from '../layout/coord'

// XXX make this async
// XXX call this from scroll-xstate as invoke (Promise)
// XXX return status
// eslint-disable-next-line functional/prefer-immutable-types
export function syncScroll1(e: HTMLDivElement, b: BoxBox): boolean {
  // XXX
  // XXX
  // XXX
  // XXX if content is not rendered yet, this triggers Forced Reflow
  // XXX see: https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing?utm_source=devtools&utm_campaign=stable#identify_forced_synchronous_layouts_and_thrashing
  // XXX
  // XXX
  // XXX
  const x = e.scrollLeft
  const y = e.scrollTop
  const width = e.scrollWidth
  const height = e.scrollHeight

  // assume valid if scrollLeft exists
  if (x === null) {
    return false
  }
  // box pointing to the identical element?
  const dw = width - b.width
  const dh = height - b.height
  if (Math.abs(dw) > 1 || Math.abs(dh) > 1) {
    // not really an error; the element may be still unstable (reflow)
    console.log(
      `scroll: target ${dw > 0 ? 'larger' : 'smaller'} than expected: target=[${width}, ${height}] vs. request=[${b.width}, ${b.height}]`
    )
    return false
  }
  const domPos = scrollToOffset(b)
  const left = Math.round(domPos.x)
  const top = Math.round(domPos.y)
  if (left < 0 || top < 0) {
    console.error(`scroll: out-of-bound request: [${b.x}], [${b.y}]`)
    return false
  }

  // commit the change!
  if (x !== left) {
    e.scrollLeft = left
  }
  if (y !== top) {
    e.scrollTop = top
  }

  const x2 = e.scrollLeft
  const dx = x2 - left
  if (Math.abs(dx) > 1) {
    console.log(
      `scroll: scrollLeft not reflected: expected=${x} vs. real=${x2}`
    )
    return false
  }
  const y2 = e.scrollTop
  const dy = y2 - top
  if (Math.abs(dy) > 1) {
    console.log(
      `scroll: scrollHeight not reflected: expected=${y} vs. real=${y2}`
    )
    return false
  }

  return true
}

////

export const currentScrollAtom: Atom<null | UiEvScroll> = createAtom(null)

export function setCurrentScroll(ev: Readonly<UiEvScroll>): void {
  currentScrollAtom.set(ev)
}

export function getCurrentScroll(): null | UiEvScroll {
  return currentScrollAtom.get()
}
