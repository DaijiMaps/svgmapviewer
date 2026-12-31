/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/functional-parameters */
import { useRef, type ReactNode } from 'react'

import { type OsmRenderMapProps } from '../../types/osm-map'
import { boxToViewBox2 } from '../box/prefixed'
import { RenderMapSymbols } from '../carto'
import { RenderMapAssetsDefault } from '../carto/assets'
import { useShadowRoot } from '../dom'
import { geo2svg } from '../geo'
import { useLayout } from '../style/style-react'
import { trunc2 } from '../utils'
import { useLayoutStyleRef } from '../viewer/layout/style-layout'
import {
  MAP_SVG_SYMBOLS_CONTENT_ID,
  MAP_SVG_SYMBOLS_ROOT_ID,
} from './map-svg-react'

export function MapSvgSymbols(props: Readonly<OsmRenderMapProps>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutStyleRef(ref, 'map-svg-symbols-root')
  useShadowRoot(MAP_SVG_SYMBOLS_ROOT_ID, <MapSvgSymbolsRoot {...props} />)

  return <div ref={ref} id={MAP_SVG_SYMBOLS_ROOT_ID} className="content svg" />
}

export function MapSvgSymbolsRoot(
  props: Readonly<OsmRenderMapProps>
): ReactNode {
  return (
    <>
      <MapSvgSymbolsSvg />
      <MapSvgSymbolsDefs {...props} />
      <style>{style}</style>
    </>
  )
}

const style = `
#map-svg-symbols-svg,
#map-svg-symbols1 {
  contain: content;
  pointer-events: none;
}
#map-svg-symbols-defs {
  display: none;
}
`

function MapSvgSymbolsSvg(): ReactNode {
  const { scroll, svg } = useLayout()

  return (
    <svg
      id={MAP_SVG_SYMBOLS_CONTENT_ID}
      className="content-svg"
      viewBox={boxToViewBox2(svg)}
      width={trunc2(scroll.width)}
      height={trunc2(scroll.height)}
    >
      <use href="#map-svg-symbols1" />
    </svg>
  )
}

function MapSvgSymbolsDefs(props: Readonly<OsmRenderMapProps>): ReactNode {
  const ref = useRef(null)
  useLayoutStyleRef(ref, 'map-svg-symbols')
  return props.data.mapCoord.matrix === undefined ? (
    <></>
  ) : (
    <svg ref={ref} id="map-svg-symbols-defs">
      <g id="map-svg-symbols1">
        <defs>
          <RenderMapAssetsDefault />
        </defs>
        <RenderMapSymbols
          {...props}
          conv={(p) => geo2svg(props.data.mapCoord, p)}
          mapSymbols={props.render.getMapSymbols()}
        />
      </g>
    </svg>
  )
}
