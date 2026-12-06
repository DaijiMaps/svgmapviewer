/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */
import { type RefObject } from 'react'

//import { notifyStyle } from '../../event/event-style'
import { useStyleRef } from '../../style/ref'
import { trunc2 } from '../../utils'
//import { viewerSend } from '../viewer-xstate'
import { fromSvgToContainer, fromSvgToContent } from './coord'
import { origLayoutAtom } from './layout'
import type { Layout } from './layout-types'

const layoutStyleRefs: Map<string, HTMLElement | SVGElement> = new Map()
const svgStyleRefs: Map<string, HTMLElement | SVGElement> = new Map()
const svgScaleStyleRefs: Map<string, HTMLElement | SVGElement> = new Map()

export function useLayoutStyleRef(
  ref: Readonly<RefObject<HTMLElement | SVGElement | null>>,
  name: string
): void {
  useStyleRef(layoutStyleRefs, ref, name)
}
export function useSvgStyleRef(
  ref: Readonly<RefObject<HTMLElement | SVGElement | null>>,
  name: string
): void {
  useStyleRef(svgStyleRefs, ref, name)
}
export function useSvgScaleStyleRef(
  ref: Readonly<RefObject<HTMLElement | SVGElement | null>>,
  name: string
): void {
  useStyleRef(svgScaleStyleRefs, ref, name)
}

function matrixTrunc2(m: DOMMatrixReadOnly): DOMMatrixReadOnly {
  return new DOMMatrixReadOnly([m.a, m.b, m.c, m.d, trunc2(m.e), trunc2(m.f)])
}

export function updateLayoutStyleRefs(layout: Readonly<Layout>): void {
  const origLayout = origLayoutAtom.get()
  const svgToContent = fromSvgToContent(layout)
  const svgToContainer = fromSvgToContainer(layout)
  const origSvgToContainer = fromSvgToContainer(origLayout)
  Array.from(layoutStyleRefs, ([, e]) => {
    const p = e.style.setProperty.bind(e.style)
    //p(`--layout-container-width`, `${trunc2(layout.container.width)}px`)
    //p(`--layout-container-height`, `${trunc2(layout.container.height)}px`)
    p(`--layout-content-matrix`, layout.content.toString())
    p(`--layout-scroll-width`, `${trunc2(layout.scroll.width)}px`)
    p(`--layout-scroll-height`, `${trunc2(layout.scroll.height)}px`)
    p(`--layout-svg-to-content-matrix`, matrixTrunc2(svgToContent).toString())
    p(
      `--layout-svg-to-container-matrix`,
      matrixTrunc2(svgToContainer).toString()
    )
    p(
      `--layout-orig-svg-to-container-matrix`,
      matrixTrunc2(origSvgToContainer).toString()
    )
  })
  Array.from(svgStyleRefs, ([, e]) => {
    const p = e.style.setProperty.bind(e.style)
    p(`--layout-svg-x`, `${trunc2(layout.svg.x).toString()}px`)
    p(`--layout-svg-y`, `${trunc2(layout.svg.y).toString()}px`)
    p(`--layout-svg-width`, `${trunc2(layout.svg.width).toString()}px`)
    p(`--layout-svg-height`, `${trunc2(layout.svg.height).toString()}px`)
  })
}

export function updateSvgScaleStyleRefs(layout: Readonly<Layout>): void {
  Array.from(svgScaleStyleRefs, ([, e]) => {
    const p = e.style.setProperty.bind(e.style)
    p(`--layout-svgscale`, `${trunc2(layout.svgScale)}`)
    p(`--layout-fontsize`, `${trunc2(layout.config.fontSize)}`)
  })
}
