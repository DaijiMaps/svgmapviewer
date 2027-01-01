/* eslint-disable @typescript-eslint/no-empty-object-type */
import { z } from 'zod'

import {
  searchAddressesSchema,
  searchInfosSchema,
  searchNamesSchema,
} from './lib/address/types-schema'
import { gameConfigSchema } from './lib/game/types-schema'
import { vecSchema } from './lib/vec/types-schema'
import {
  floorsConfigSchema,
  type FloorsConfigSchema,
} from './types/floor-schema'
import { type UiConfigSchema, uiConfigSchema } from './types/ui-config-schema'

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
export { floorsConfigSchema, labelsSchema } from './types/floor-schema'
