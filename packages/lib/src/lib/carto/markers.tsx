/* eslint-disable functional/no-expression-statements */
import {
  Fragment,
  useMemo,
  useRef,
  type PropsWithChildren,
  type ReactNode,
} from 'react'

import { type OsmRenderMapProps } from '../../types'
import { geo2svg, type MapCoord } from '../geo'
import { useMapStyleRef } from '../map/style'
import { usePosition } from '../position'
//import { useLayoutSvgScaleS } from '../style/style-react'
import { type V } from '../tuple'
import { trunc2 } from '../utils'
import { vecFromV, vecTransform } from '../vec/prefixed'
import {
  useLayoutStyleRef,
  useSvgScaleStyleRef,
} from '../viewer/layout/style-layout'
import { useZoomSStyleRef } from '../viewer/layout/style-zoom'
import { entryToVs } from './point'
import { RenderUses3 } from './symbols'
import { type MapMarker, type RenderMapMarkersProps } from './types'

export function RenderMapMarkers(
  props: Readonly<PropsWithChildren<OsmRenderMapProps & RenderMapMarkersProps>>
): ReactNode {
  const ref = useRef<SVGGElement>(null)

  useMapStyleRef(ref, 'map-markers')

  const sz = useMemo(() => 25 / props.fontSize, [props.fontSize])
  // XXX accuracy

  return (
    <defs ref={ref} className="map-markers">
      {props.children}
      <RenderCircle sz={sz} />
      <RenderPosition sz={sz} />
      {/*
      <RenderPositionCircle sz={sz} />
      */}
      <style>
        <RenderPositionStyle {...props} />
      </style>
    </defs>
  )
}

export function RenderMarkerUses(
  props: Readonly<{
    coord: MapCoord
    sz: number
    name: string
    href: string
    vs: V[]
  }>
): ReactNode {
  return (
    <>
      {props.vs
        .map(vecFromV)
        .map((v) => geo2svg(props.coord, v))
        .map(({ x, y }, j) => (
          <use
            key={j}
            className={`${props.name}-${j}`}
            href={props.href}
            style={{
              transform:
                `translate(${trunc2(x)}px, ${trunc2(y)}px)` +
                `scale(var(${props.sz}))`,
            }}
          />
        ))}
    </>
  )
}

export function RenderMarkers(
  props: Readonly<{ sz: number; name: string; vs: MapMarker[] }>
): ReactNode {
  const h = (props.sz * 1.5) / 2
  const r = Math.sqrt(2) * h
  return (
    <>
      {props.vs
        .flatMap((m) =>
          m.data === undefined
            ? []
            : [{ name: m.name, href: m.href, x: m.data[0], y: m.data[1] }]
        )
        .map(({ name }, idx) => (
          <path
            key={idx}
            className={name}
            fill="white"
            fillOpacity="1"
            stroke="gray"
            strokeWidth={r / 20}
            d={trimFloatString(markerPathD(h, r))}
          />
        ))}
    </>
  )
}

export function RenderCircle(props: Readonly<{ sz: number }>): ReactNode {
  const r = props.sz / 2
  return (
    <path
      id="point-name-marker"
      fill="white"
      fillOpacity="0.5"
      stroke="none"
      strokeWidth={r / 20}
      d={trimFloatString(circlePathD(r))}
    />
  )
}

export function RenderPosition(props: Readonly<{ sz: number }>): ReactNode {
  const ref = useRef(null)
  useSvgScaleStyleRef(ref, 'position')
  return (
    <path
      ref={ref}
      id="position"
      className="position"
      fill="red"
      fillOpacity="1"
      stroke="none"
      d={trimFloatString(positionPathD(props.sz))}
    />
  )
}

/*
export function RenderPositionCircle(
  // XXX accuracy
  props: Readonly<{ sz: number }>
): ReactNode {
  const ref = useRef(null)
  useSvgScaleStyleRef(ref, 'position-circle')
  return (
    <path
      ref={ref}
      id="position-circle"
      className="position-circle"
      fill="red"
      stroke="none"
      d={trimFloatString(positionCirclePathD(props.sz))}
    />
  )
}
*/

function circlePathD(r: number): string {
  return `
M 0,0
m ${-r},0
a ${r},${r} 0,1,1 ${2 * r},0
a ${r},${r} 0,1,1 ${-2 * r},0
z
`
}

function markerPathD(h: number, r: number): string {
  return `
M 0,0
l ${-h},${-h}
a ${r},${r} 0,1,1 ${2 * h},0
z
`
}

function positionPathD(sz: number): string {
  const r = sz / 2
  const h = r / Math.sqrt(2)
  return `
${markerPathD(h, r)}
m 0,${-h - r / 4}
a ${r / 2},${r / 2} 0,1,0 0,${-r}
a ${r / 2},${r / 2} 0,1,0 0,${r}
z
`
}

/*
function positionCirclePathD(sz: number): string {
  // XXX
  // XXX
  // XXX
  // XXX
  // XXX
  // XXX reflect accuracy
  const r = sz * 5
  // XXX
  // XXX
  // XXX
  // XXX
  // XXX
  return `
m 0,${r}
a ${r},${r} 0,1,0 0,${-r * 2}
a ${r},${r} 0,1,0 0,${r * 2}
z
`
}
*/

export function RenderPositionStyle(
  props: Readonly<
    OsmRenderMapProps & {
      fontSize: number
    }
  >
): ReactNode {
  const position = usePosition()
  //const s = useLayoutSvgScaleS()
  //const sz = s * props.fontSize * 0.9

  if (position === null || props.data.mapCoord.matrix === undefined) {
    return (
      <>{`
#position, #position-circle {
  display: none;
}`}</>
    )
  }

  const { x, y } = vecTransform(
    { x: position.coords.longitude, y: position.coords.latitude },
    props.data.mapCoord.matrix
  )

  return (
    <>{`
#position {
  display: initial !important;
  transform: translate(${x}px, ${y}px) scale(calc(var(--layout-svgscale) * var(--layout-fontsize) * 0.9));
}
#position-circle {
  fill-opacity: 0.5;
}
`}</>
  )
}

export function RenderMapMarkers2(
  props: Readonly<OsmRenderMapProps & RenderMapMarkersProps>
): ReactNode {
  const ref = useRef(null)

  //useMapStyleRef(ref, 'map-symbols')
  useZoomSStyleRef(ref, 'map-markers')
  useLayoutStyleRef(ref, 'map-markers')
  useSvgScaleStyleRef(ref, 'map-markers')

  return (
    <div ref={ref} className="map-markers content-html">
      {props.mapMarkers.map((entry, i) => {
        return (
          <Fragment key={i}>
            <RenderUses3
              name={entry.name}
              href={entry.href}
              vs={entryToVs(props.data.mapData, entry)}
              conv={props.conv}
            />
          </Fragment>
        )
      })}
      <RenderPosition2 {...props} />
      <RenderPositionCircle2 {...props} />
    </div>
  )
}

function RenderPosition2({ conv }: Readonly<RenderMapMarkersProps>): ReactNode {
  const position = usePosition()
  return (
    <RenderUses3
      name={'position'}
      href={'#position'}
      vs={
        !position ? [] : [[position.coords.longitude, position.coords.latitude]]
      }
      conv={conv}
    />
  )
}

function RenderPositionCircle2({
  conv,
}: Readonly<RenderMapMarkersProps>): ReactNode {
  const position = usePosition()
  return (
    <RenderUses3
      name={'position-circle'}
      href={'#position-circle'}
      vs={
        !position ? [] : [[position.coords.longitude, position.coords.latitude]]
      }
      conv={conv}
    />
  )
}

function trimFloatString(s: string): string {
  return s.replaceAll(/([.]\d\d)\d*/g, '$1')
}
