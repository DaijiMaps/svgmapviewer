import { Function } from 'effect'

import { boxUnit, type BoxBox } from '../../box/prefixed'
import { dommatrixreadonly as matrix } from '../../matrix/dommatrixreadonly'
import { vecVec, type VecVec } from '../../vec/prefixed'
import { fit } from './fit'
import {
  type ContainerLayoutConfig,
  type ContentLayoutCoord,
  type FontLayoutConfig,
  type LayoutConfig,
  type LayoutCoord,
  type ScrollLayoutCoord,
  type SvgLayoutConfig,
  type SvgLayoutCoord,
} from './layout-types'

//// LayoutCoord
//// makeCoord
//// fromScrollToContainer
//// fromSvgToContainer

export const emptyFontLayoutConfig: FontLayoutConfig = {
  fontSize: 16,
}

export const emptyContainerLayoutConfig: ContainerLayoutConfig = {
  container: boxUnit,
}

export const emptySvgLayoutConfig: SvgLayoutConfig = {
  outer: boxUnit,
  inner: boxUnit,
  svgScale: 1,
}

export const emptyLayoutConfig: LayoutConfig = {
  ...emptyFontLayoutConfig,
  ...emptyContainerLayoutConfig,
  ...emptySvgLayoutConfig,
}

////

export const emptyLayoutCoord: Readonly<LayoutCoord> = {
  container: boxUnit,
  scroll: boxUnit,
  content: matrix(),
  svgOffset: { x: -0, y: -0 },
  svgScale: 1,
  svg: boxUnit,
}

////

// `original' layout; fit to container (window)
// == layout before expanded
export function configCoord(
  fontSize: number,
  container: BoxBox,
  svg: BoxBox
): LayoutConfig {
  const { outer, scale } = fit(container, svg)
  return {
    fontSize,
    container,
    outer,
    inner: svg,
    svgScale: scale,
  }
}

export function makeCoord({
  container,
  outer,
  svgScale,
  inner,
}: ContainerLayoutConfig & SvgLayoutConfig): LayoutCoord {
  const { x, y } = outer
  return {
    container: container,
    scroll: container,
    content: matrix(),
    svgOffset: { x: -x, y: -y },
    svgScale,
    svg: inner,
  }
}

////

// scroll -> container
export function fromScrollToContainer({
  scroll,
}: Readonly<ScrollLayoutCoord>): DOMMatrixReadOnly {
  return matrix().translate(scroll.x, scroll.y)
}

export function fromContentToScroll({
  content,
}: Readonly<ContentLayoutCoord>): DOMMatrixReadOnly {
  return content
}

// svg -> content
export function fromSvgToContent(
  m: Readonly<SvgLayoutCoord>
): DOMMatrixReadOnly {
  return matrix()
    .translate(-m.svgOffset.x, -m.svgOffset.y)
    .scale(1 / m.svgScale, 1 / m.svgScale)
    .translate(-m.svg.x, -m.svg.y)
}

////

// svg -> scroll
export function fromSvgToScroll(
  m: Readonly<ContentLayoutCoord & SvgLayoutCoord>
): DOMMatrixReadOnly {
  return m.content.multiply(fromSvgToContent(m))
}

// svg -> container
export function fromSvgToContainer(
  m: Readonly<LayoutCoord>
): DOMMatrixReadOnly {
  return fromScrollToContainer(m).multiply(fromSvgToScroll(m))
}

/** Convert between DOM scroll coordinates and layout scroll offsets (`-x`, `-y`). */
export function scrollToOffset({ x, y }: VecVec): VecVec {
  return vecVec(-x, -y)
}

export { type LayoutCoord, type ScrollLayoutCoord, type SvgLayoutCoord }

//// memoized versions

type FromSvgToScroll_ = (
  args: Readonly<{ m: Readonly<ContentLayoutCoord & SvgLayoutCoord> }>
) => DOMMatrixReadOnly
export const fromSvgToScroll_: FromSvgToScroll_ = Function.memoize(
  ({ m }: Readonly<{ m: Readonly<ContentLayoutCoord & SvgLayoutCoord> }>) =>
    fromSvgToScroll(m)
)

type FromSvgToContainer_ = (
  args: Readonly<{ m: Readonly<LayoutCoord> }>
) => DOMMatrixReadOnly
export const fromSvgToContainer_: FromSvgToContainer_ = Function.memoize(
  ({
    m,
  }: Readonly<{
    m: Readonly<LayoutCoord>
  }>) => fromSvgToContainer(m)
)
