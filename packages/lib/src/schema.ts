/* eslint-disable @typescript-eslint/no-empty-object-type */
import { z } from 'zod'

import {
  searchAddressesSchema,
  searchInfosSchema,
  searchNamesSchema,
} from './lib/address/types-schema'
import { gameConfigSchema } from './lib/game/types-schema'
import { vecSchema } from './lib/vec/types-schema'

//const addressSchema = z.tuple([z.string(), floorPosSchema])
type BoxSchema = z.ZodObject<{
  x: z.ZodNumber
  y: z.ZodNumber
  width: z.ZodNumber
  height: z.ZodNumber
}>

export const boxSchema: BoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
})

// osmMapDataSchema
// osmMapMapSchema
// mapCoordSchema
// uiConfigSchema

type OsmMapDataSchema = z.ZodObject<{}>

const osmMapDataSchema: OsmMapDataSchema = z.object({})

type OsmMapMapSchema = z.ZodObject<{}>

const osmMapMapSchema: OsmMapMapSchema = z.object({})

type RefSchema = z.ZodObject<{
  svg: typeof vecSchema
  geo: typeof vecSchema
}>

const refSchema: RefSchema = z.object({
  svg: vecSchema,
  geo: vecSchema,
})

type RefsSchema = z.ZodArray<typeof refSchema>

export const refsSchema: RefsSchema = z.array(refSchema)

type EstimateSchema = z.ZodObject<{
  refs: RefsSchema
  power: z.ZodOptional<z.ZodNumber>
}>

const estimateSchema: EstimateSchema = z.object({
  refs: refsSchema,
  power: z.number().optional(),
})

type LatlonSchema = z.ZodObject<{
  lat: z.ZodNumber
  lon: z.ZodNumber
}>

const latlonSchema: LatlonSchema = z.object({
  lat: z.number(),
  lon: z.number(),
})

type GeolocSchema = z.ZodObject<{
  coord: LatlonSchema
  accuracy: z.ZodNumber
  timestamp: z.ZodNumber
}>

const geolocSchema: GeolocSchema = z.object({
  coord: latlonSchema,
  accuracy: z.number(),
  timestamp: z.number(),
})

type MapCoordDebugSchema = z.ZodObject<{
  geoloc: z.ZodOptional<GeolocSchema>
}>

export const mapCoordDebugSchema: MapCoordDebugSchema = z.object({
  geoloc: geolocSchema.optional(),
})

type MapCoordSchema = z.ZodObject<{
  svgp: z.ZodOptional<typeof vecSchema>
  svgq: z.ZodOptional<typeof vecSchema>
  geop: z.ZodOptional<typeof vecSchema>
  geoq: z.ZodOptional<typeof vecSchema>
  geolen: z.ZodOptional<z.ZodNumber>
  direct: z.ZodOptional<z.ZodBoolean>
  estimate: z.ZodOptional<EstimateSchema>
  debug: z.ZodOptional<MapCoordDebugSchema>
}>

export const mapCoordSchema: MapCoordSchema = z.object({
  svgp: vecSchema.optional(),
  svgq: vecSchema.optional(),
  geop: vecSchema.optional(),
  geoq: vecSchema.optional(),
  geolen: z.number().optional(),
  direct: z.boolean().optional(),
  estimate: estimateSchema.optional(),
  // XXX meter2svg
  // XXX conv
  debug: mapCoordDebugSchema.optional(),
})

type MiniMapSchema = z.ZodObject<{
  areaPath: z.ZodOptional<z.ZodString>
  scale: z.ZodOptional<z.ZodNumber>
  zoomEps: z.ZodOptional<z.ZodNumber>
  frameStrokeWidth: z.ZodOptional<z.ZodNumber>
}>

export const miniMapSchema: MiniMapSchema = z.object({
  areaPath: z.string().optional(),
  scale: z.number().optional(),
  zoomEps: z.number().optional(),
  frameStrokeWidth: z.number().optional(),
})

type UiConfigSchema = z.ZodObject<{
  showGuides: z.ZodBoolean
  showRecenter: z.ZodOptional<z.ZodBoolean>
  showRotate: z.ZodOptional<z.ZodBoolean>
  fastZoom: z.ZodOptional<z.ZodBoolean>
  showMiniMap: z.ZodOptional<z.ZodBoolean>
  miniMap: z.ZodOptional<MiniMapSchema>
}>

export const uiConfigSchema: UiConfigSchema = z.object({
  showGuides: z.boolean(),
  showRecenter: z.boolean().optional(),
  showRotate: z.boolean().optional(),
  fastZoom: z.boolean().optional(),
  showMiniMap: z.boolean().optional(),
  miniMap: miniMapSchema.optional(),
})

// osmDataConfigSchema
// osmRenderConfigSchema
// osmSearchConfigSchema

type OsmDataConfigSchema = z.ZodObject<{
  origViewBox: BoxSchema
  mapData: typeof osmMapDataSchema
  mapMap: typeof osmMapMapSchema
  mapCoord: MapCoordSchema
}>

export const osmDataConfigSchema: OsmDataConfigSchema = z.object({
  origViewBox: boxSchema,
  mapData: osmMapDataSchema,
  mapMap: osmMapMapSchema,
  mapCoord: mapCoordSchema,
})

type OsmRenderConfigSchema = z.ZodObject<{}>

export const osmRenderConfigSchema: OsmRenderConfigSchema = z.object({
  //renderMap
  //readonly isMapRendered: () => boolean
  //readonly getMapNames: OsmGetMapNames
  //readonly getMapPaths: () => readonly Readonly<OsmMapPathOps>[]
  //readonly getMapObjects: () => readonly Readonly<OsmMapObjects>[]
  //readonly getMapSymbols: () => readonly Readonly<OsmMapSymbols>[]
  //readonly getMapMarkers: () => readonly Readonly<OsmMapMarkers>[]
  //readonly mapSvgStyle: string
  //readonly cartoConfig?: OsmCartoConfig
})

type OsmSearchConfigSchema = z.ZodObject<{}>

export const osmSearchConfigSchema: OsmSearchConfigSchema = z.object({
  //readonly osmSearchEntries: readonly Readonly<OsmSearchEntry>[] // XXX
  //readonly getSearchEntries: OsmGetSearchEntries
  //readonly getSearchInfo: OsmGetSearchInfo
  //readonly RenderInfo: RenderInfo
})

// floorTspanSchema
// labelTextSchema
// floorSchema
// floorsConfigSchema

type LabelTspanSchema = z.ZodObject<{
  attrs: z.ZodRecord<
    z.ZodString,
    z.ZodUnion<[z.ZodNull, z.ZodNumber, z.ZodString]>
  >
  text: z.ZodUnion<[z.ZodNull, z.ZodString]>
}>

const labelTspanSchema: LabelTspanSchema = z.object({
  attrs: z.record(z.string(), z.union([z.null(), z.number(), z.string()])),
  text: z.union([z.null(), z.string()]),
})

type LabelTextSchema = z.ZodObject<{
  attrs: z.ZodRecord<
    z.ZodString,
    z.ZodUnion<[z.ZodNull, z.ZodNumber, z.ZodString]>
  >
  children: z.ZodArray<LabelTspanSchema>
}>

const labelTextSchema: LabelTextSchema = z.object({
  attrs: z.record(z.string(), z.union([z.null(), z.number(), z.string()])),
  children: z.array(labelTspanSchema),
})

type FloorSchema = z.ZodObject<{
  name: z.ZodString
  href: z.ZodOptional<z.ZodString>
  file: z.ZodOptional<z.ZodString>
  labels: z.ZodOptional<z.ZodArray<LabelTextSchema>>
  layers: z.ZodOptional<z.ZodArray<z.ZodString>>
}>

export const floorSchema: FloorSchema = z.object({
  name: z.string(),
  href: z.string().optional(),
  file: z.string().optional(),
  labels: z.array(labelTextSchema).optional(),
  layers: z.array(z.string()).optional(),
})

type FloorsSchema = z.ZodArray<FloorSchema>

export const floorsSchema: FloorsSchema = z.array(floorSchema)

type FloorsConfigSchema = z.ZodObject<{
  initialFidx: z.ZodNumber
  floors: FloorsSchema
  layers: z.ZodOptional<FloorsSchema>
  //labelsMap: z.ZodOptional<z.ZodMap<z.ZodString, z.ZodArray<LabelTextSchema>>>
  labelsCircleRadius: z.ZodOptional<z.ZodNumber>
  labelsCircleStyle: z.ZodOptional<z.ZodString>
  labelsStyle: z.ZodOptional<z.ZodString>
}>

export const floorsConfigSchema: FloorsConfigSchema = z.object({
  initialFidx: z.number(),
  floors: z.array(floorSchema),
  layers: z.array(floorSchema).optional(),
  //labelsMap: z.map(z.string(), z.array(labelTextSchema)).optional(),
  labelsCircleRadius: z.number().optional(),
  labelsCircleStyle: z.string().optional(),
  labelsStyle: z.string().optional(),
})

// labelsSchema

type LabelsSchema = z.ZodArray<LabelTextSchema>

export const labelsSchema: LabelsSchema = z.array(labelTextSchema)

// svgMapViewerConfigSchema

type SvgMapViewerConfigSchema = z.ZodObject<{
  root: z.ZodString
  href: z.ZodString
  width: z.ZodNumber
  height: z.ZodNumber
  origViewBox: BoxSchema // XXX
  origBoundingBox: z.ZodOptional<BoxSchema> // XXX
  fontSize: z.ZodNumber
  backgroundColor: z.ZodOptional<z.ZodString>
  title: z.ZodString
  subtitle: z.ZodString
  copyright: z.ZodString
  zoomFactor: z.ZodNumber
  searchAddresses: z.ZodOptional<typeof searchAddressesSchema>
  searchNames: z.ZodOptional<typeof searchNamesSchema>
  searchInfos: z.ZodOptional<typeof searchInfosSchema>
  floorsConfig: z.ZodOptional<FloorsConfigSchema>
  uiConfig: z.ZodOptional<UiConfigSchema>
  gameConfig: z.ZodOptional<typeof gameConfigSchema>
}>

export const svgMapViewerConfigSchema: SvgMapViewerConfigSchema = z.object({
  root: z.string(),
  href: z.string(),
  width: z.number(),
  height: z.number(),
  origViewBox: boxSchema, // XXX
  origBoundingBox: boxSchema.optional(), // XXX
  fontSize: z.number(),
  backgroundColor: z.string().optional(),
  title: z.string(),
  subtitle: z.string(),
  copyright: z.string(),
  zoomFactor: z.number(),
  searchAddresses: searchAddressesSchema.optional(),
  searchNames: searchNamesSchema.optional(),
  searchInfos: searchInfosSchema.optional(),
  floorsConfig: floorsConfigSchema.optional(),
  uiConfig: uiConfigSchema.optional(),
  gameConfig: gameConfigSchema.optional(),
  //isContainerRendered: () => boolean
  //isUiRendered: () => boolean
})

type SvgMapViewerConfigUserSchema = z.ZodObject<{
  root: z.ZodOptional<z.ZodString>
  href: z.ZodOptional<z.ZodString>
  width: z.ZodOptional<z.ZodNumber>
  height: z.ZodOptional<z.ZodNumber>
  origViewBox: z.ZodOptional<BoxSchema> // XXX
  origBoundingBox: z.ZodOptional<z.ZodOptional<BoxSchema>> // XXX
  fontSize: z.ZodOptional<z.ZodNumber>
  backgroundColor: z.ZodOptional<z.ZodOptional<z.ZodString>>
  title: z.ZodOptional<z.ZodString>
  subtitle: z.ZodOptional<z.ZodString>
  copyright: z.ZodOptional<z.ZodString>
  zoomFactor: z.ZodOptional<z.ZodNumber>
  searchAddresses: z.ZodOptional<z.ZodOptional<typeof searchAddressesSchema>>
  searchNames: z.ZodOptional<z.ZodOptional<typeof searchNamesSchema>>
  searchInfos: z.ZodOptional<z.ZodOptional<typeof searchInfosSchema>>
  floorsConfig: z.ZodOptional<z.ZodOptional<FloorsConfigSchema>>
  uiConfig: z.ZodOptional<z.ZodOptional<UiConfigSchema>>
  gameConfig: z.ZodOptional<z.ZodOptional<typeof gameConfigSchema>>
}>

export const svgMapViewerConfigUserSchema: SvgMapViewerConfigUserSchema =
  svgMapViewerConfigSchema.partial()

////

export {
  addressSchema,
  addrsSchema,
  namesSchema,
  posSchema,
} from './lib/address/types-schema'
