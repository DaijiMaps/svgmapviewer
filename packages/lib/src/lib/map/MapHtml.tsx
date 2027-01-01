/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */

import { Fragment, useRef, type CSSProperties, type ReactNode } from 'react'

import type { POI } from '../../types/poi'

import { type OsmRenderMapProps } from '../../types/osm-map'
import { MarkerAssets, SymbolAssets } from '../carto/assets'
import { RenderMapMarkers2 } from '../carto/markers'
import { RenderMapSymbols2 } from '../carto/symbols'
import { ZOOM_DURATION_CONTAINER } from '../css'
import { useShadowRoot } from '../dom'
import { geo2svg, type MapCoord } from '../geo'
import { trunc2 } from '../utils'
import {
  useLayoutStyleRef,
  useSvgScaleStyleRef,
} from '../viewer/layout/style-layout'
import { useZoomSStyleRef } from '../viewer/layout/style-zoom'
import { MAP_HTML_CONTENT_ID, MAP_HTML_ROOT_ID } from './map-svg-react'
import { useNames } from './names'

export function MapHtml(
  props: Readonly<OsmRenderMapProps & { coord: Readonly<MapCoord> }>
): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutStyleRef(ref, 'map-html-root')
  useShadowRoot(MAP_HTML_ROOT_ID, <MapHtmlRoot {...props} />)

  return (
    <div
      ref={ref}
      id={MAP_HTML_ROOT_ID}
      className="content svg"
      style={{
        //contain: 'strict',
        contentVisibility: 'auto',
      }}
    />
  )
}

function MapHtmlRoot(
  props: Readonly<OsmRenderMapProps & { coord: Readonly<MapCoord> }>
): ReactNode {
  const ref = useRef(null)
  useZoomSStyleRef(ref, 'map-html')
  useLayoutStyleRef(ref, 'map-html')
  useSvgScaleStyleRef(ref, 'map-html')
  return (
    <>
      <div ref={ref} id={MAP_HTML_CONTENT_ID} className="content-html labels">
        <MapHtmlPointNames {...props} />
      </div>
      <MapSvgSymbolsDefs />
      {props.data.mapCoord.matrix && (
        <RenderMapSymbols2
          {...props}
          conv={(p) => geo2svg(props.data.mapCoord, p)}
          mapSymbols={props.render.getMapSymbols()}
        />
      )}
      <MapSvgMarkersDefs />
      {props.data.mapCoord.matrix && (
        <RenderMapMarkers2
          {...props}
          conv={(p) => geo2svg(props.data.mapCoord, p)}
          mapMarkers={props.render.getMapMarkers()}
          fontSize={16}
        />
      )}
      <style>{style}</style>
    </>
  )
}

// XXX
// XXX
// XXX
// XXX fix 'contain'
// XXX
// XXX
// XXX

const style = `
.content-html {
  position: absolute;
  left: 0;
  top: 0;
  width: var(--layout-scroll-width);
  height: var(--layout-scroll-height);
  transform: var(--layout-svg-to-content-matrix);
  transform-origin: 0% 0%;
}
.content-html.zooming > .map-symbol,
.content-html.zooming > .label {
  will-change: transform;
  animation: xxx-label ${ZOOM_DURATION_CONTAINER}ms ease forwards;
}
.stroke {
  text-stroke: 3px white;
  -webkit-text-stroke: 3px white;
}
.label {
  --poi-scale: 0.05;
}
.map-symbol {
  --poi-scale: 0.02;
}
.map-symbol,
.label {
  color: black;
  font-weight: bold;
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0% 0%;
  transform:
    translate(var(--poi-x), var(--poi-y))
    scale(
      calc(
        var(--layout-fontsize) *
        var(--layout-svgscale) *
        var(--poi-scale))
      )
    translate(-50%, -50%);
}
.label::before {
  content: "";
  position: absolute;
  top: 0;
  left: 10em;
  aspect-ratio: 1 / 1;
  min-width: 20%;
  min-height: 20%;
  z-index: -1;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  transform: translate(-50%, calc(-50% + 0.75em));
}
svg {
  display: block;
}
@keyframes xxx-label {
  from {
    transform:
      translate(var(--poi-x), var(--poi-y))
      scale(
        calc(
          var(--layout-fontsize) *
          var(--layout-svgscale) *
          var(--poi-scale))
        )
      translate(-50%, -50%);
  }
  to {
    transform:
      translate(var(--poi-x), var(--poi-y))
      scale(
        calc(
          1 / var(--zoom-s-symbols) *
          var(--layout-fontsize) *
          var(--layout-svgscale) *
          var(--poi-scale))
        )
      translate(-50%, -50%);
  }
}
`

function MapHtmlPointNames(
  props: Readonly<
    OsmRenderMapProps & { coord: Readonly<MapCoord> } & {
      stroke?: boolean
    }
  >
): ReactNode {
  const { pointNames } = useNames()

  return (
    <>
      {pointNames
        .map((p) => ({
          ...p,
          coord: geo2svg(props.coord, p.coord),
        }))
        .map((poi, idx) => (
          <Fragment key={idx}>
            <PointName idx={idx} poi={poi} stroke={props.stroke} />
          </Fragment>
        ))}
    </>
  )
}

function PointName({
  idx,
  poi,
  stroke,
}: Readonly<{ idx: number; poi: POI; stroke?: boolean }>): ReactNode {
  return (
    <div
      className="label"
      data-idx={idx}
      data-poi-x={trunc2(poi.coord.x)}
      data-poi-y={trunc2(poi.coord.y)}
      style={
        {
          '--poi-x': `${trunc2(poi.coord.x)}px`,
          '--poi-y': `${trunc2(poi.coord.y)}px`,
          display: idx % 2 === 0 ? null : 'none',
        } as CSSProperties
      }
    >
      {(typeof poi.name === 'string' ? [poi.name] : poi.name).map((s, idx2) => (
        <p
          key={idx2}
          className={stroke ? 'stroke' : undefined}
          style={{ margin: 0, textAlign: 'center', width: '20em' }}
        >
          {s}
        </p>
      ))}
    </div>
  )
}

function MapSvgSymbolsDefs(): ReactNode {
  return (
    <svg id="map-svg-symbols-defs">
      <g id="map-svg-symbols1">
        <defs>
          <SymbolAssets />
        </defs>
      </g>
    </svg>
  )
}

export function MapSvgMarkersDefs(): ReactNode {
  return (
    <svg id="map-svg-markers-defs">
      <g id="map-svg-markers1">
        <defs>
          <MarkerAssets />
        </defs>
        <style>{markerStyle}</style>
      </g>
    </svg>
  )
}

const markerStyle = `
#position-circle {
  fill-opacity: 0.5;
  animation: pulsing 5s linear infinite;
}

@keyframes pulsing {
  0% {
    transform: scale(0);
    fill-opacity: 0.5;
  }
  20% {
    transform: scale(1);
    fill-opacity: 0;
  }
  100% {
    transform: scale(1);
    fill-opacity: 0;
  }
}
`

/*
        <RenderMapSymbols
          {...props}
          m={props.data.mapCoord.matrix}
          mapSymbols={props.render.getMapSymbols()}
        />
*/
