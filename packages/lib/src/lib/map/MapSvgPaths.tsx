/* eslint-disable functional/no-expression-statements */

import { useRef, type ReactNode } from 'react'

import { useConfig } from '../../config'
import { type OsmRenderMapProps } from '../../types'
import { boxToViewBox2 } from '../box/prefixed'
import { RenderMapPaths } from '../carto'
import { useShadowRoot } from '../dom'
import { useLayout } from '../style/style-react'
import { trunc2 } from '../utils'
import { useLayoutStyleRef } from '../viewer/layout/style-layout'
import {
  MAP_SVG_PATHS_CONTENT_ID,
  MAP_SVG_PATHS_ROOT_ID,
} from './map-svg-react'

export function MapSvgPaths(props: Readonly<OsmRenderMapProps>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutStyleRef(ref, 'map-svg-paths-root' + (props.suffix ?? ''))
  useShadowRoot(
    MAP_SVG_PATHS_ROOT_ID + (props.suffix ?? ''),
    <MapSvgPathsRoot {...props} />,
    props.suffix === '-minimap' ? 'minimap' : undefined
  )

  return (
    <div
      ref={ref}
      id={MAP_SVG_PATHS_ROOT_ID + (props.suffix ?? '')}
      className="content svg"
    />
  )
}

export function MapSvgPathsRoot(props: Readonly<OsmRenderMapProps>): ReactNode {
  return (
    <>
      <MapSvgPathsSvg {...props} />
      <MapSvgPathsDefs {...props} />
      <style>{style(props.suffix)}</style>
    </>
  )
}

const style = (suffix?: string) => `
#${MAP_SVG_PATHS_CONTENT_ID + (suffix ?? '')},
#map1${suffix ?? ''} {
  contain: content;
  pointer-events: none;
}
#map-svg-paths-defs${suffix ?? ''} {
  display: none;
}
`

function MapSvgPathsSvg(props: Readonly<OsmRenderMapProps>): ReactNode {
  const { scroll, svg } = useLayout()
  const cfg = useConfig()

  return (
    <svg
      id={MAP_SVG_PATHS_CONTENT_ID + (props.suffix ?? '')}
      className={`content-svg ${props.fixed ? 'fixed' : ''}`}
      viewBox={boxToViewBox2(props.fixed ? cfg.origViewBox : svg)}
      width={props.fixed ? '100%' : trunc2(scroll.width)}
      height={props.fixed ? '100%' : trunc2(scroll.height)}
    >
      <use href={'#map1' + (props.suffix ?? '')} />
    </svg>
  )
}

function MapSvgPathsDefs(props: Readonly<OsmRenderMapProps>): ReactNode {
  return props.data.mapCoord.matrix === undefined ? (
    <></>
  ) : (
    <svg id={'map-svg-paths-defs' + (props.suffix ?? '')} viewBox="0 0 1 1">
      <defs>
        <g id={'map1' + (props.suffix ?? '')} className="map">
          <RenderMapPaths
            {...props}
            m={props.data.mapCoord.matrix}
            mapPaths={props.render.getMapPaths()}
          />
          <style>{props.render.mapSvgStyle}</style>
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
