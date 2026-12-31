import { type ReactNode } from 'react'

import { type OsmRenderMapProps } from '../../types/osm-map'
import { RenderMapObjects } from './objects'
import { RenderMapPaths } from './paths'

export function RenderMapCommon(props: Readonly<OsmRenderMapProps>): ReactNode {
  const style = props.render.mapSvgStyle

  return props.data.mapCoord.matrix === undefined ? (
    <></>
  ) : (
    <>
      <g id="map1" className="map">
        <RenderMapPaths {...props} mapPaths={props.render.getMapPaths()} />
        <RenderMapObjects
          {...props}
          mapObjects={props.render.getMapObjects()}
        />
        <style>{style}</style>
      </g>
    </>
  )
}
