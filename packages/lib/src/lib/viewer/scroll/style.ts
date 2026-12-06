/* eslint-disable functional/no-return-void */
/* eslint-disable functional/no-expression-statements */
import type { RefObject } from 'react'

import type { CurrentScroll } from '../../../types'
import { boxBox, type BoxBox } from '../../box/prefixed'
import { useStyleRef } from '../../style/ref'
import { currentScrollAtom, origScrollAtom, syncScroll1 } from './scroll'

const scrollContainerRefs: Map<string, HTMLDivElement> = new Map()

export function useScrollContainerRef(
  ref: Readonly<RefObject<HTMLDivElement | null>>,
  name: string
): void {
  useStyleRef(scrollContainerRefs, ref, name)
}

export function updateScrollContainerRefs1(
  b: BoxBox,
  name: string
): boolean | undefined {
  const e = scrollContainerRefs.get(name)
  if (!e) return undefined
  return syncScroll1(e, b)
}

export function getScrollContainerRefs1(name: string): BoxBox | undefined {
  const e = scrollContainerRefs.get(name)
  if (!e) return undefined
  const x = e.scrollLeft
  const y = e.scrollTop
  const width = e.scrollWidth
  const height = e.scrollHeight
  return boxBox(x, y, width, height)
}

////

const scrollRefs: Map<string, HTMLDivElement> = new Map()

export function useScrollRef(
  ref: Readonly<RefObject<HTMLDivElement | null>>,
  name: string
): void {
  useStyleRef(scrollRefs, ref, name)
}

export function updateScrollRefs(s: Readonly<null | CurrentScroll>): void {
  const os = origScrollAtom.get()
  if (os === null || s === null) return
  Array.from(scrollRefs, ([, e]) => {
    const p = e.style.setProperty.bind(e.style)
    p(`--scroll-x`, `${s.scroll.x}px`)
    p(`--scroll-y`, `${s.scroll.y}px`)
    p(`--scroll-orig-x`, `${os.scroll.x}px`)
    p(`--scroll-orig-y`, `${os.scroll.y}px`)
  })
}

currentScrollAtom.subscribe(updateScrollRefs)
