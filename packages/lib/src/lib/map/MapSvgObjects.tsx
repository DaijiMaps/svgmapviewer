/* eslint-disable functional/no-expression-statements */

import { useRef, type ReactNode } from 'react'

import { type OsmRenderMapProps } from '../../types'
import { boxToViewBox2 } from '../box/prefixed'
import { RenderMapObjects } from '../carto'
import { useShadowRoot } from '../dom'
import { useLayout } from '../style/style-react'
import { trunc2 } from '../utils'
import { useLayoutStyleRef } from '../viewer/layout/style-layout'
import {
  MAP_SVG_OBJECTS_CONTENT_ID,
  MAP_SVG_OBJECTS_ROOT_ID,
} from './map-svg-react'

export function MapSvgObjects(props: Readonly<OsmRenderMapProps>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutStyleRef(ref, 'map-svg-objects-root' + (props.suffix ?? ''))
  useShadowRoot(
    MAP_SVG_OBJECTS_ROOT_ID + (props.suffix ?? ''),
    <MapSvgObjectsRoot {...props} />
  )

  return (
    <div
      ref={ref}
      id={MAP_SVG_OBJECTS_ROOT_ID + (props.suffix ?? '')}
      className="content svg"
    />
  )
}

export function MapSvgObjectsRoot(
  props: Readonly<OsmRenderMapProps>
): ReactNode {
  return (
    <>
      <MapSvgObjectsSvg suffix={props.suffix} />
      <MapSvgObjectsDefs {...props} />
      <style>{style(props.suffix)}</style>
    </>
  )
}

const style = (suffix?: string) => `
#${MAP_SVG_OBJECTS_CONTENT_ID + (suffix ?? '')},
#map1 {
  contain: content;
  pointer-events: none;
}
#map-svg-objects-defs {
  display: none;
}
`

function MapSvgObjectsSvg({
  suffix,
}: Readonly<{ suffix?: string }>): ReactNode {
  const { scroll, svg } = useLayout()

  return (
    <svg
      id={MAP_SVG_OBJECTS_CONTENT_ID + (suffix ?? '')}
      className="content-svg"
      viewBox={boxToViewBox2(svg)}
      width={trunc2(scroll.width)}
      height={trunc2(scroll.height)}
    >
      <use href={'#map-svg-objects1' + (suffix ?? '')} />
    </svg>
  )
}

function MapSvgObjectsDefs(props: Readonly<OsmRenderMapProps>): ReactNode {
  return props.data.mapCoord.matrix === undefined ? (
    <></>
  ) : (
    <svg id={'map-svg-objects-defs' + (props.suffix ?? '')} viewBox="0 0 1 1">
      <defs>
        <g id={'map-svg-objects1' + (props.suffix ?? '')}>
          <RenderMapObjects
            {...props}
            m={props.data.mapCoord.matrix}
            mapObjects={props.render.getMapObjects()}
          />
        </g>
      </defs>
      <style>
        {`
.map-paths,
.map-objects,
.map-symbols,
path {
  contain: content;
}
`}
      </style>
    </svg>
  )
}
