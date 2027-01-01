import { z } from 'zod'

import { vecSchema } from '../vec/types-schema'

export type RefSchema = z.ZodObject<{
  svg: typeof vecSchema
  geo: typeof vecSchema
}>

export const refSchema: RefSchema = z.object({
  svg: vecSchema,
  geo: vecSchema,
})

export type RefsSchema = z.ZodArray<typeof refSchema>

export const refsSchema: RefsSchema = z.array(refSchema)

export type EstimateSchema = z.ZodObject<{
  refs: RefsSchema
  power: z.ZodOptional<z.ZodNumber>
}>

export const estimateSchema: EstimateSchema = z.object({
  refs: refsSchema,
  power: z.number().optional(),
})

export type LatlonSchema = z.ZodObject<{
  lat: z.ZodNumber
  lon: z.ZodNumber
}>

export const latlonSchema: LatlonSchema = z.object({
  lat: z.number(),
  lon: z.number(),
})

export type GeolocSchema = z.ZodObject<{
  coord: LatlonSchema
  accuracy: z.ZodNumber
  timestamp: z.ZodNumber
}>

export const geolocSchema: GeolocSchema = z.object({
  coord: latlonSchema,
  accuracy: z.number(),
  timestamp: z.number(),
})
