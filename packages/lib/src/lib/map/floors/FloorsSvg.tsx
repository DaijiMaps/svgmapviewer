import { useAtom } from '@xstate/store-react'
/* eslint-disable functional/no-return-void */
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */
import {
  Fragment,
  useMemo,
  useRef,
  type PropsWithChildren,
  type ReactNode,
} from 'react'

import { useConfig } from '../../../config'
import {
  type Floor,
  type FloorsConfig,
  type LabelText,
  type OsmRenderMapProps,
} from '../../../types'
import { boxToViewBox2, type BoxBox } from '../../box/prefixed'
import { floor_appearing_animation } from '../../css'
import { geo2svg, type MapCoord } from '../../geo'
import { meter2svg } from '../../geo/coord'
import { lonLat2Vec } from '../../geo/position'
import { usePosition } from '../../position'
import { useLayout2 } from '../../style/style-react'
import {
  useFloors,
  type UseFloorsReturn,
} from '../../viewer/floors/floors-react'
import { floorsSend, urlsAtom } from '../../viewer/floors/floors-xstate'
import { useFloorRef } from '../../viewer/floors/style'
import { useLayoutStyleRef } from '../../viewer/layout/style-layout'
import { MAP_SVG_FLOORS } from '../map-svg-react'
import { getLabels } from './labels'
import type { FloorProps } from './types'

export function RenderFloorsSvg({
  floors,
  data: { origViewBox, mapCoord },
  suffix,
  fixed,
  simple,
}: Readonly<OsmRenderMapProps>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutStyleRef(ref, `map-floors-svg${suffix ?? ''}`)
  const ctx = useFloors()
  return (
    <div
      ref={ref}
      className={`content map-floors-svg${suffix ?? ''} ${fixed ? 'fixed' : ''}`}
    >
      <RenderFloorsSvgSvg suffix={suffix ?? ''} fixed={fixed}>
        {floors?.floors.map((floor, idx) => (
          <Fragment key={idx}>
            <RenderFloorSvg
              fidx={ctx.fidx}
              idx={idx}
              floor={floor}
              labelsMap={floors?.labelsMap}
              origViewBox={origViewBox}
              ctx={ctx}
              coord={mapCoord}
              suffix={suffix ?? ''}
              simple={simple}
            />
          </Fragment>
        ))}
      </RenderFloorsSvgSvg>
      <style>{svgStyle}</style>
    </div>
  )
}

const svgStyle = `
svg.content-svg {
  width: var(--layout-scroll-width);
  height: var(--layout-scroll-height);
}
svg.content-svg.fixed {
  width: 100%;
  height: 100%;
}
${floor_appearing_animation}
`

function RenderFloorsSvgSvg(
  props: Readonly<PropsWithChildren<{ suffix?: string; fixed?: boolean }>>
): ReactNode {
  const ref = useRef(null)
  const { viewBox } = useLayout2()
  const cfg = useConfig()
  useLayoutStyleRef(ref, `floors-svg${props.suffix ?? ''}`)

  // only this part is re-rendered after zoom (viewbox change)
  return (
    <svg
      ref={ref}
      id={`${MAP_SVG_FLOORS}${props.suffix ?? ''}`}
      className={`content-svg ${props.fixed ? 'fixed' : ''}`}
      viewBox={
        !(props.fixed ?? false)
          ? viewBox
          : boxToViewBox2(cfg.origBoundingBox ?? cfg.origViewBox)
      }
    >
      {props.children}
    </svg>
  )
}

type RenderFloorProps = Readonly<{
  fidx: number
  idx: number
  floor: Floor
  origViewBox: BoxBox
  ctx: UseFloorsReturn
  labelsMap?: FloorsConfig['labelsMap']
  coord: MapCoord
  suffix?: string
  simple?: boolean
}>

function RenderFloorSvg({
  idx,
  floor,
  origViewBox,
  labelsMap,
  coord,
  suffix,
  simple,
}: RenderFloorProps): ReactNode {
  const ref = useRef(null)
  useFloorRef(ref, `svg${suffix ?? ''}-${idx}`)
  return (
    <g
      ref={ref}
      className={`floor fidx-${idx}`}
      onAnimationEnd={() => floorsSend({ type: 'ANIMATION.END', idx })}
      data-idx={idx}
    >
      <RenderFloorImages
        origViewBox={origViewBox}
        names={floor.layers ?? [floor.name]}
      />
      {!(simple ?? false) && coord.conv && (
        <RenderFloorPositionCircle coord={coord} />
      )}
      {!(simple ?? false) && (
        <RenderFloorLabelCircles
          idx={idx}
          labels={
            floor.labels ?? getLabels(labelsMap, floor.name.toLowerCase())
          }
        />
      )}
      <style>{floorSvgStyle}</style>
    </g>
  )
}

const floorSvgStyle = `
.position-circle {
  fill-opacity: 0.5;
  animation: pulsing 5s linear infinite;
}

@keyframes pulsing {
  0% {
    transform: scale(0);
    fill-opacity: 0.5;
  }
  25% {
    transform: scale(1);
    fill-opacity: 0;
  }
  100% {
    transform: scale(1);
    fill-opacity: 0;
  }
}
`

function RenderFloorImages({ origViewBox, names }: FloorProps): ReactNode {
  const urls = useAtom(urlsAtom)
  // XXX better "loading" display?
  return (
    <g className="images">
      {names.map((name, idx) => (
        <image
          key={idx}
          x={origViewBox.x}
          y={origViewBox.y}
          width={origViewBox.width}
          height={origViewBox.height}
          href={urls.get(name)}
        />
      ))}
    </g>
  )
}

function RenderFloorPositionCircle({
  coord,
}: Readonly<{ coord: MapCoord }>): ReactNode {
  const p = usePositionSvg(coord)
  return p === null ? (
    <></>
  ) : (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <circle className="position-circle" r={p.r} fill="red" />
    </g>
  )
}

function usePositionSvg(coord: Readonly<MapCoord>): null | {
  x: number
  y: number
  r: number
} {
  const geoloc = usePosition()
  // XXX scale accuracy (m) to svg
  if (geoloc === null) return null
  const pgeo = lonLat2Vec(geoloc.coord)
  const p = geo2svg(coord, pgeo)
  const r = geoloc.accuracy * meter2svg(coord, pgeo)
  return { ...p, r }
}

function RenderFloorLabelCircles({
  labels,
}: Readonly<{
  idx: number
  labels?: readonly LabelText[]
}>): ReactNode {
  const cfg = useConfig()
  const fcfg = useMemo(() => cfg.floorsConfig, [cfg])
  return fcfg === undefined || fcfg.labelsCircleRadius === undefined ? (
    <></>
  ) : (
    <g className="label-circles">
      {labels?.map((_text, idx) => (
        <circle
          className="label-circle"
          key={idx}
          cx={Number(_text.attrs?.['x']) || 0}
          cy={Number(_text.attrs?.['y']) || 0}
          r={fcfg.labelsCircleRadius}
        ></circle>
      ))}
      <style>{fcfg.labelsCircleStyle}</style>
    </g>
  )
}
