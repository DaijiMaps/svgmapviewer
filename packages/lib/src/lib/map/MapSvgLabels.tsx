/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/functional-parameters */
import { Fragment, useMemo, useRef, type ReactNode } from 'react'

import { type OsmRenderMapProps, type POI } from '../../types'
import { boxToViewBox2 } from '../box/prefixed'
import { useShadowRoot } from '../dom'
import { useLayout, useLayoutSvgScaleS } from '../style/style-react'
import { voffset } from '../text'
import { trunc2 } from '../utils'
import type { VecVec } from '../vec/prefixed'
import { useLayoutStyleRef } from '../viewer/layout/style-layout'
import {
  MAP_SVG_LABELS_CONTENT_ID,
  MAP_SVG_LABELS_ROOT_ID,
} from './map-svg-react'
import { useNameRanges, useNames } from './names'

export function MapSvgLabels(props: Readonly<OsmRenderMapProps>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutStyleRef(ref, `map-html-root${props.suffix}`)
  useShadowRoot(MAP_SVG_LABELS_ROOT_ID, <MapSvgLabelsRoot {...props} />)

  return <div ref={ref} id={MAP_SVG_LABELS_ROOT_ID} className="content svg" />
}

export function MapSvgLabelsRoot(
  props: Readonly<OsmRenderMapProps>
): ReactNode {
  const f = props.carto?.filterLabelsByRange ?? true

  return (
    <>
      <MapSvgLabelsSvg />
      <MapSvgLabelsDefs {...props} />
      {f ? <MapSvgLabelsStyleRanges /> : <></>}
      <MapSvgLabelsStyleSizes />
      <style>{style}</style>
    </>
  )
}

const style = `
#map-svg-labels-svg,
#map-svg-labels1 {
  contain: content;
  pointer-events: none;
}
#map-svg-labels-defs {
  display: none;
}
text, tspan {
  contain: layout;
  pointer-events: none;
}
`

function MapSvgLabelsUses(props: Readonly<OsmRenderMapProps>): ReactNode {
  const { pointNames, areaNames } = useNames()
  const m = useMemo(
    () => props.data.mapCoord.matrix,
    [props.data.mapCoord.matrix]
  )

  return m === undefined ? (
    <></>
  ) : (
    <g id="map-svg-labels1">
      <g>
        {pointNames
          .map((p) => ({ ...p, coord: m.transformPoint(p.coord) }))
          .map(({ id, coord, size }, idx) => (
            <PointNameUse idx={idx} id={id} coord={coord} size={size} />
          ))}
      </g>
      <g>
        {areaNames
          .map((p) => ({ ...p, coord: m.transformPoint(p.coord) }))
          .map(({ id, coord, size }, idx) => (
            <AreaNameUse idx={idx} id={id} coord={coord} size={size} />
          ))}
      </g>
    </g>
  )
}

function PointNameUse({
  idx,
  id,
  coord: { x, y },
  size,
}: Readonly<{
  idx: number
  id: null | number
  coord: VecVec
  size: number
}>): ReactNode {
  return (
    <use
      key={idx}
      href={`#name-${id}`}
      style={{
        transform: `translate(${trunc2(x)}px, ${trunc2(y)}px) scale(${Math.round(size / 10) / 16})`,
      }}
    />
  )
}

function AreaNameUse({
  idx,
  id,
  coord: { x, y },
  size,
}: Readonly<{
  idx: number
  id: null | number
  coord: VecVec
  size: number
}>): ReactNode {
  return (
    <use
      key={idx}
      id={`use-${id}`}
      href={`#name-${id}`}
      style={
        {
          '--x': `${trunc2(x)}px`,
          '--y': `${trunc2(y)}px`,
          '--scale': `${Math.round(size / 10) / 16})`,
          transform: `translate(var(--x), var(--y)) scale(var(--scale))`,
        } as React.CSSProperties
      }
    />
  )
}

function MapSvgLabelsStyleRanges(): ReactNode {
  const { areaRange } = useNameRanges()

  const iids = Array.from(areaRange.insides.keys())
    .map((id) => `#use-${id}`)
    .join(', ')
  const oids = Array.from(areaRange.outsides.keys())
    .map((id) => `#use-${id}`)
    .join(', ')

  return (
    <style>{`
${iids} {
  display: initial;
}
${oids} {
  display: none;
}
/* define these to kick style re-calculation */
use {
  --n-insides: ${iids.length};
  --n-outsides: ${oids.length};
}
`}</style>
  )
}

function MapSvgLabelsStyleSizes(): ReactNode {
  const { sizes } = useNames()
  const s = useLayoutSvgScaleS()

  const opacities = useMemo(() => getOpacities(sizes, s), [s, sizes])

  return (
    <style>{`
${opacities
  .map(
    ({ size, opacity }) => `
.size-${size} {
  opacity: ${opacity};
}
`
  )
  .reduce((a, b) => a + b)}
`}</style>
  )
}

function MapSvgLabelsSvg({ suffix }: Readonly<{ suffix?: string }>): ReactNode {
  const { scroll, svg } = useLayout()

  return (
    <svg
      id={MAP_SVG_LABELS_CONTENT_ID + (suffix ?? '')}
      className="content-svg"
      viewBox={boxToViewBox2(svg)}
      width={trunc2(scroll.width)}
      height={trunc2(scroll.height)}
    >
      <use href="#map-svg-labels1" />
    </svg>
  )
}

function MapSvgLabelsDefs(props: Readonly<OsmRenderMapProps>): ReactNode {
  const { pointNames, areaNames } = useNames()

  return (
    <svg id={`map-svg-labels-defs` + (props.suffix ?? '')}>
      <defs>
        <g>
          {pointNames.map((poi, idx) => (
            <Fragment key={idx}>
              <RenderName _poi={poi} />
            </Fragment>
          ))}
        </g>
        <g>
          {areaNames.map((poi, idx) => (
            <Fragment key={idx}>
              <RenderName _poi={poi} />
            </Fragment>
          ))}
        </g>
        <MapSvgLabelsUses {...props} />
      </defs>
    </svg>
  )
}

function RenderName(props: Readonly<{ _poi: POI }>): ReactNode {
  const { id, name } = props._poi
  const { sizeMap } = useNames()

  const sz = id === null ? undefined : sizeMap.get(id)
  return sz === undefined ? (
    <></>
  ) : (
    <text id={`name-${id}`} className={`size-${sz}`}>
      {(typeof name === 'string' ? [name] : name).map((n, j) => (
        <Fragment key={j}>
          <tspan
            textAnchor="middle"
            alignmentBaseline="middle"
            x="0"
            y={trunc2(voffset(name.length, j) * 16)}
            fill="none"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={1}
          >
            {n}
          </tspan>
          <tspan
            textAnchor="middle"
            alignmentBaseline="middle"
            x="0"
            y={trunc2(voffset(name.length, j) * 16)}
            fill="black"
          >
            {n}
          </tspan>
        </Fragment>
      ))}
    </text>
  )
}

function getOpacities(
  sizes: readonly number[],
  scale: number
): readonly { size: number; opacity: number }[] {
  return sizes.map((size) => {
    const l = Math.pow(2, size)
    const ss = l / scale
    const MAX = 1000
    const MIN = 0
    const opacity = trunc2(
      Math.pow(ss > MAX ? 0 : ss < MIN ? 1 : (MAX - ss) / (MAX - MIN), 2)
    )
    return { size, opacity }
  })
}
