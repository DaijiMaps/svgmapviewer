import { Fragment, type ReactNode } from 'react'

import type { VecConv } from '../vec/prefixed'

import { type OsmDataConfig, type OsmRenderMapProps } from '../../types/osm-map'
import { geo2svg } from '../geo'
import { lineOps } from './paths-line'
import { multiPolygonOps } from './paths-multipolygon'
import { type MapPathOps, type OsmMapPathOps } from './types'

export function RenderMapPaths(
  props: Readonly<
    OsmRenderMapProps & {
      mapPaths: readonly OsmMapPathOps[]
    }
  >
): ReactNode {
  return (
    <g className="map-paths">
      {props.mapPaths.map((layer, i) => (
        <Fragment key={i}>
          {layer instanceof Array ? (
            <g className="map-paths-group">
              {layer.map((l, j) => (
                <Fragment key={j}>
                  {layerToPaths(l, props.data, (p) =>
                    geo2svg(props.data.mapCoord, p)
                  )}
                </Fragment>
              ))}
            </g>
          ) : (
            <>
              {layerToPaths(layer, props.data, (p) =>
                geo2svg(props.data.mapCoord, p)
              )}
            </>
          )}
        </Fragment>
      ))}
    </g>
  )
}

function layerToPaths(
  layer: MapPathOps,
  data: Readonly<OsmDataConfig>,
  m: VecConv
): ReactNode {
  return layer.type === 'line'
    ? lineOps.renderPaths(lineOps, layer, m, data.mapData.lines.features)
    : multiPolygonOps.renderPaths(
        multiPolygonOps,
        layer,
        m,
        data.mapData.multipolygons.features
      )
}
