/* eslint-disable @typescript-eslint/no-empty-object-type */
// osmMapDataSchema
// osmMapMapSchema
// mapCoordSchema
// uiConfigSchema

import { z } from 'zod'

import { boxSchema, type BoxSchema } from '../box/schema'
import { vecSchema } from '../vec/types-schema'
import {
  estimateSchema,
  geolocSchema,
  type EstimateSchema,
  type GeolocSchema,
} from './estimate-types-schema'

type OsmMapDataSchema = z.ZodObject<{}>

const osmMapDataSchema: OsmMapDataSchema = z.object({})

type OsmMapMapSchema = z.ZodObject<{}>

const osmMapMapSchema: OsmMapMapSchema = z.object({})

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
