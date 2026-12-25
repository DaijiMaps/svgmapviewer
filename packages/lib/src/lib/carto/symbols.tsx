/* eslint-disable functional/no-expression-statements */
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { Fragment } from 'react/jsx-runtime'

import { type OsmRenderMapProps } from '../../types'
import { ZOOM_DURATION_CONTAINER } from '../css'
import { useMapStyleRef } from '../map/style'
import { type V } from '../tuple'
import { trunc2 } from '../utils'
import type { VecVec } from '../vec/prefixed'
import {
  useLayoutStyleRef,
  useSvgScaleStyleRef,
} from '../viewer/layout/style-layout'
import { useZoomSStyleRef } from '../viewer/layout/style-zoom'
import { entryToVs } from './point'
import { type RenderMapSymbolsProps } from './types'

export function RenderMapSymbols(
  props: Readonly<OsmRenderMapProps & RenderMapSymbolsProps>
): ReactNode {
  const ref = useRef<SVGGElement>(null)

  useMapStyleRef(ref, 'map-symbols')
  useZoomSStyleRef(ref, 'map-symbols')
  useSvgScaleStyleRef(ref, 'map-symbols')

  return (
    <g ref={ref} className="map-symbols">
      {props.mapSymbols.map((entry, i) => {
        return (
          <Fragment key={i}>
            <RenderUses
              name={entry.name}
              href={entry.href}
              vs={entryToVs(props.data.mapData, entry)}
              geo2svg={(p) => props.m.transformPoint(p)}
            />
          </Fragment>
        )
      })}
      <style>{style}</style>
    </g>
  )
}

export function RenderMapSymbols2(
  props: Readonly<OsmRenderMapProps & RenderMapSymbolsProps>
): ReactNode {
  const ref = useRef(null)

  //useMapStyleRef(ref, 'map-symbols')
  useZoomSStyleRef(ref, 'map-symbols')
  useLayoutStyleRef(ref, 'map-symbols')
  useSvgScaleStyleRef(ref, 'map-symbols')

  return (
    <div ref={ref} className="map-symbols content-html">
      {props.mapSymbols.map((entry, i) => {
        return (
          <Fragment key={i}>
            <RenderUses2
              name={entry.name}
              href={entry.href}
              vs={entryToVs(props.data.mapData, entry)}
              geo2svg={(p) => props.m.transformPoint(p)}
            />
          </Fragment>
        )
      })}
      <style>{style}</style>
    </div>
  )
}

// XXX
// XXX
// XXX
// XXX
// XXX
// XXX NOT working on Safari
// XXX
// XXX
// XXX
// XXX
// XXX

const style = `
/*
.map-symbols > .map-symbol {
  transform:
    translate(var(--map-symbol-x), var(--map-symbol-y))
    scale(calc(var(--layout-fontsize) * 1.5 * var(--layout-svgscale) / 72));
}
.map-symbols.zooming {
  & > .map-symbol {
    will-change: transform;
    animation: xxx-map-symbol ${ZOOM_DURATION_CONTAINER}ms ease forwards;
  }
}
@keyframes xxx-map-symbol {
  from {
    transform:
      translate(var(--map-symbol-x), var(--map-symbol-y))
      scale(
        calc(
          var(--layout-fontsize) *
          1.5 *
          var(--layout-svgscale) /
          72))
      translate3d(0,0,0);
  }
  to {
    transform:
      translate(var(--map-symbol-x), var(--map-symbol-y))
      scale(
        calc(
          1 / var(--zoom-s-symbols) *
          var(--layout-fontsize) *
          1.5 *
          var(--layout-svgscale) /
          72))
      translate3d(0,0,0);
  }
}
*/
`

// eslint-disable-next-line functional/no-mixed-types
type RenderUseProps = Readonly<{
  readonly name: string
  readonly href: string
  readonly vs: readonly V[]
  readonly geo2svg: (geo: VecVec) => VecVec
}>

export function RenderUses(props: RenderUseProps): ReactNode {
  return (
    <>
      {props.vs
        .map(([x, y]) => props.geo2svg({ x, y }))
        .map(({ x, y }, j) => (
          <use
            key={j}
            className={`map-symbol ${props.name} ${props.name}-${j}`}
            href={props.href}
            style={
              {
                '--map-symbol-x': `${x}px`.replaceAll(/([.]\d\d)\d*/g, '$1'),
                '--map-symbol-y': `${y}px`.replaceAll(/([.]\d\d)\d*/g, '$1'),
                display: j % 10 === 0 ? null : 'none',
              } as CSSProperties
            }
          />
        ))}
    </>
  )
}

export function RenderUses2(props: RenderUseProps): ReactNode {
  return (
    <>
      {props.vs
        .map(([x, y]) => props.geo2svg({ x, y }))
        .map(({ x, y }, j) => (
          <div
            key={j}
            className={`map-symbol ${props.name} ${props.name}-${j}`}
            style={
              {
                '--poi-x': `${trunc2(x)}px`,
                '--poi-y': `${trunc2(y)}px`,
                display: j % 5 === 0 ? null : 'none',
              } as CSSProperties
            }
          >
            <svg viewBox="-36 -36 72 72" width="72" height="72">
              <use href={props.href} />
            </svg>
          </div>
        ))}
    </>
  )
}

export function RenderUses3(props: RenderUseProps): ReactNode {
  return (
    <>
      {props.vs
        .map(([x, y]) => props.geo2svg({ x, y }))
        //.map(() => props.m.transformPoint({ x: 140.148628, y: 36.244937 }))
        .map(({ x, y }, j) => (
          <div
            key={j}
            className={`map-symbol ${props.name} ${props.name}-${j}`}
            style={
              {
                '--poi-x': `${trunc2(x)}px`,
                '--poi-y': `${trunc2(y)}px`,
                display: j % 5 === 0 ? null : 'none',
              } as CSSProperties
            }
          >
            <svg viewBox="-1000 -1000 2000 2000" width="2000" height="2000">
              <use href={props.href} />
            </svg>
          </div>
        ))}
    </>
  )
}
