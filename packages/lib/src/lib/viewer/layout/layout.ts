/* eslint-disable functional/no-expression-statements */
import { createAtom, type Atom } from '@xstate/store'
import { pipe } from 'effect'

//import { type ReadonlyDeep } from 'type-fest'
import {
  boxCenter,
  //boxEq,
  boxMove,
  boxMoveTo,
  boxScaleAt,
  boxUnit,
  type BoxBox,
} from '../../box/prefixed'
import { dommatrixreadonlyRotateAt } from '../../matrix/dommatrixreadonly'
import {
  vecAdd,
  vecScale,
  vecSub,
  vecTransform,
  vecVec,
  type VecVec as Vec,
} from '../../vec/prefixed'
import {
  configCoord,
  emptyLayoutCoord,
  fromSvgToContainer,
  scrollToOffset,
  makeCoord,
} from './coord'
import {
  type Layout,
  type LayoutConfig,
  type LayoutCoord,
  type ScrollLayoutCoord,
  type SvgLayoutCoord,
} from './layout-types'

//// LayoutConfig
//// Layout

export const emptyLayoutConfig: Readonly<LayoutConfig> = {
  fontSize: 16,
  container: boxUnit,
  outer: boxUnit,
  inner: boxUnit,
  svgScale: 1,
}

export const emptyLayout: Layout = {
  ...emptyLayoutCoord,
  config: emptyLayoutConfig,
}

export const origLayoutAtom: Atom<Layout> = createAtom<Layout>(emptyLayout)
export const layoutAtom: Atom<Layout> = createAtom<Layout>(emptyLayout)

//// configCoord
//// makeLayout

export function makeLayout(config: LayoutConfig): Layout {
  return {
    config,
    ...makeCoord(config),
  }
}

// reset (recenter) but keep rotate
export function resetLayout({ config, content }: Layout): Layout {
  return {
    config,
    ...makeCoord(config),
    content, // preserve rotate
  }
}

export function initLayout(
  fontSize: number,
  container: BoxBox,
  svg: BoxBox
): Layout {
  return makeLayout(configCoord(fontSize, container, svg))
}

export function resizeLayout(
  fontSize: number,
  container: BoxBox,
  svg: BoxBox
): Layout {
  // XXX
  // XXX
  // XXX
  // XXX config.fontSize (coming from getComputedStyle()) is unstable???
  // XXX
  // XXX
  // XXX
  //const { fontSize } = getComputedStyle(document.body)
  const origLayout = initLayout(fontSize, container, svg)
  origLayoutAtom.set(origLayout)
  return expandLayoutSquare(origLayout)
}

//// expandLayoutSquare
//// expandLayoutCenter
//// expandLayout

export function expandLayoutSquare(layout: Layout): Layout {
  const cursor = boxCenter(layout.scroll)

  // (expand to be squared) * (scale)
  const ratio = layout.container.width / layout.container.height
  const sx = ratio < 1 ? 1 / ratio : 1
  const sy = ratio < 1 ? 1 : 1 * ratio

  return expandLayout(layout, sx, sy, cursor)
}

export function expandLayoutCenter(layout: Layout, expand: number): Layout {
  const cursor = boxCenter(layout.scroll)

  return expandLayout(layout, expand, expand, cursor)
}

function expandLayout(
  layout: Layout,
  sx: number,
  sy: number,
  cursor: Vec
): Layout {
  const m = fromSvgToContainer(layout).inverse()
  const o = vecTransform(cursor, m)

  const scroll = boxScaleAt(layout.scroll, [sx, sy], cursor.x, cursor.y)

  const svgOffset = vecScale(layout.svgOffset, [sx, sy])

  const svg = boxScaleAt(layout.svg, [sx, sy], o.x, o.y)

  return {
    ...layout,
    scroll,
    svgOffset,
    svg,
  }
}

//// relocLayout
//// moveLayout
//// zoomLayout
//// recenterLayout
//// scrollLayout

export function relocLayout(layout: Layout, dest: Vec): Layout {
  return {
    ...layout,
    scroll: boxMoveTo(layout.scroll, dest),
  }
}

export function moveLayout(layout: Layout, move: Vec): Layout {
  return {
    ...layout,
    scroll: boxMove(layout.scroll, move),
  }
}

export function zoomLayout(
  layout: Layout,
  svg: BoxBox,
  svgScale: number
): Layout {
  return {
    ...layout,
    svg,
    svgScale,
  }
}

// always rotate at scroll's center
export function rotateLayout(layout: Layout, deg: number): Layout {
  const o = boxCenter({ ...layout.scroll, x: 0, y: 0 })
  const content = dommatrixreadonlyRotateAt(deg, o.x, o.y).multiply(
    layout.content
  )

  return {
    ...layout,
    content,
  }
}

export function recenterLayout(layout: Layout, start: Vec): Layout {
  const scroll = boxMoveTo(layout.scroll, start)

  const m = layout.content.inverse()

  const o = boxCenter(layout.scroll) // vecVec(layout.scroll.width / 2, layout.scroll.height / 2)
  const d = vecSub(layout.scroll, start)
  const p = vecAdd(o, d)

  const o1 = vecTransform(o, m)
  const p1 = vecTransform(p, m)
  const dcontent = vecSub(p1, o1)

  const dsvg = vecScale(dcontent, -layout.svgScale)

  const svg = boxMove(layout.svg, dsvg)

  return {
    ...layout,
    scroll,
    svg,
  }
}

// reflect DOM scroll value and recenter
export function scrollLayout(layout: Layout, domscroll: Vec): Layout {
  const start: Vec = vecVec(layout.scroll.x, layout.scroll.y)
  const stop: Vec = scrollToOffset(domscroll)
  const move = vecSub(stop, start)
  return pipe(
    layout,
    (l) => moveLayout(l, move),
    (l) => recenterLayout(l, start)
  )
}

////

export {
  type Layout,
  type LayoutConfig,
  type LayoutCoord,
  type ScrollLayoutCoord,
  type SvgLayoutCoord,
}
