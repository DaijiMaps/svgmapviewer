import type { VecVec } from '../vec/prefixed'

import {
  type LineFeature,
  type MultiPolygonGeoJSON,
  type PointFeature,
  type PolygonFeature,
} from '../geo'
import { type Line, type MultiPolygon, type Point } from '../geo/path-types'
import {
  type LinesFilter,
  type MultiPolygonsFilter,
  type PointsFilter,
} from '../geo/poi-types'

//// paths

export type MapPathOps = MapLinePathOps | MapMultiPolygonPathOps

export type OsmMapPathOps = MapPathOps | readonly MapPathOps[]

// eslint-disable-next-line functional/no-mixed-types
export interface MapLinePathOps {
  readonly type: 'line'
  readonly name: string
  readonly width?: number
  readonly widthScale?: number
  readonly filter?: LinesFilter
  readonly data?: () => readonly Line[]
}

// eslint-disable-next-line functional/no-mixed-types
export interface MapMultiPolygonPathOps {
  readonly type: 'multipolygon'
  readonly name: string
  readonly width?: number
  readonly widthScale?: number
  readonly filter?: MultiPolygonsFilter
  readonly data?: () => readonly MultiPolygon[]
}

//// markers

// eslint-disable-next-line functional/no-mixed-types
export interface RenderMapMarkersProps {
  readonly conv: (p: VecVec) => VecVec
  readonly mapMarkers: readonly OsmMapMarkers[]
  readonly fontSize: number
  //readonly s: number
}

export interface MapMarker {
  readonly name: string
  readonly href: string
  readonly data?: Point
}

export interface OsmMapMarkers extends WithFilters {
  readonly name: string
  readonly href: string
}

//// objects

// XXX take size (width/height)
// XXX calc stroke-width (0.05% of width/height)
export interface OsmMapObjects extends WithFilters {
  readonly name: string
  readonly path: string
  readonly width: number
}

//// symbols

// eslint-disable-next-line functional/no-mixed-types
export interface RenderMapSymbolsProps {
  readonly conv: (p: VecVec) => VecVec
  readonly mapSymbols: readonly OsmMapSymbols[]
}

export interface OsmMapSymbols extends WithFilters {
  readonly name: string
  readonly href: string
}

//// common

export interface WithFilters {
  readonly pointsFilter?: PointsFilter
  readonly linesFilter?: LinesFilter
  readonly polygonsFilter?: MultiPolygonsFilter
  readonly data?: readonly Point[]
}

export interface WithFeatures<P = object> {
  readonly pointFeatures: readonly PointFeature<P>[]
  readonly lineFeatures: readonly LineFeature<P>[]
  readonly polygonFeatures: readonly PolygonFeature<P>[]
}

////

export interface OsmCartoConfig {
  readonly backgroundColor?: string
  readonly mapSvgStyle?: string

  readonly internals?: MultiPolygonGeoJSON

  readonly skipNamePattern?: RegExp
  readonly splitNamePattern?: RegExp

  readonly filterLabelsByRange?: boolean
}
