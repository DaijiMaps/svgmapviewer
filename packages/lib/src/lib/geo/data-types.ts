import type { VecVec } from '../vec/prefixed'
import type { Refs } from './estimate-types'
import {
  emptyGeoJSON,
  type LineStringGeoJSON,
  type MultiPolygonGeoJSON,
  type PointGeoJSON,
} from './geojson-types'
import {
  type OsmLineFeature,
  type OsmLineStringGeoJSON,
  type OsmMultiLineStringFeature,
  type OsmMultiLineStringGeoJSON,
  type OsmMultiPolygonFeature,
  type OsmMultiPolygonGeoJSON,
  type OsmPointFeature,
  type OsmPointGeoJSON,
} from './osm-types'

export interface OsmMapData {
  areas: MultiPolygonGeoJSON
  internals: MultiPolygonGeoJSON
  origin: PointGeoJSON
  measures: LineStringGeoJSON<MeasureProperties>
  viewbox: LineStringGeoJSON

  points: OsmPointGeoJSON
  lines: OsmLineStringGeoJSON
  multilinestrings: OsmMultiLineStringGeoJSON
  multipolygons: OsmMultiPolygonGeoJSON
}

export const emptyMapData: OsmMapData = {
  areas: emptyGeoJSON as MultiPolygonGeoJSON,
  internals: emptyGeoJSON as MultiPolygonGeoJSON,
  origin: emptyGeoJSON as PointGeoJSON,
  measures: emptyGeoJSON as LineStringGeoJSON<MeasureProperties>,
  viewbox: emptyGeoJSON as LineStringGeoJSON,

  points: emptyGeoJSON as OsmPointGeoJSON,
  lines: emptyGeoJSON as OsmLineStringGeoJSON,
  multilinestrings: emptyGeoJSON as OsmMultiLineStringGeoJSON,
  multipolygons: emptyGeoJSON as OsmMultiPolygonGeoJSON,
}

////

export type PointMap = ReadonlyMap<number, OsmPointFeature>
export type LineMap = ReadonlyMap<number, OsmLineFeature>
export type MultiLineStringMap = ReadonlyMap<number, OsmMultiLineStringFeature>
export type MultiPolygonMap = ReadonlyMap<number, OsmMultiPolygonFeature>

export interface OsmMapMap {
  pointMap: PointMap
  lineMap: LineMap
  multilinestringMap: MultiLineStringMap
  multipolygonMap: MultiPolygonMap
}

export const emptyMapMap: OsmMapMap = {
  pointMap: new Map(),
  lineMap: new Map(),
  multilinestringMap: new Map(),
  multipolygonMap: new Map(),
}

////

export interface MeasureProperties {
  direction: string
  distance: number
  ellipsoidal_distance: number
}

export interface GeoEstimate {
  refs: Refs
  power?: number
}

export interface MapCoordConv {
  geo2svg: (pgeo: VecVec) => VecVec
  svg2geo: (psvg: VecVec) => VecVec
  meter2svg?: (pgeo: VecVec) => number
}

export interface MapCoord {
  matrix?: DOMMatrixReadOnly
  svgp?: VecVec
  svgq?: VecVec
  geop?: VecVec
  geoq?: VecVec
  geolen?: number // meter
  direct?: boolean // POIs have SVG coords (rather than GEO coords)
  estimate?: GeoEstimate
  meter2svg?: number
  conv?: MapCoordConv
  debug?: {
    geoloc?: GeoLoc
  }
}

export interface LonLat {
  readonly lon: number
  readonly lat: number
}

export interface GeoLoc {
  readonly coord: LonLat
  readonly accuracy: number
  readonly timestamp: number
}

export interface GeoLocError {
  readonly message: string
}

export const emptyMapCoord: MapCoord = {
  matrix: new DOMMatrixReadOnly(),
}
