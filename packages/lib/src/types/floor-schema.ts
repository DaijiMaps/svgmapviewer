// floorTspanSchema
// labelTextSchema
// floorSchema
// floorsConfigSchema

import { z } from 'zod'

export type LabelTspanSchema = z.ZodObject<{
  attrs: z.ZodRecord<
    z.ZodString,
    z.ZodUnion<[z.ZodNull, z.ZodNumber, z.ZodString]>
  >
  text: z.ZodUnion<[z.ZodNull, z.ZodString]>
}>

export const labelTspanSchema: LabelTspanSchema = z.object({
  attrs: z.record(z.string(), z.union([z.null(), z.number(), z.string()])),
  text: z.union([z.null(), z.string()]),
})

export type LabelTextSchema = z.ZodObject<{
  attrs: z.ZodRecord<
    z.ZodString,
    z.ZodUnion<[z.ZodNull, z.ZodNumber, z.ZodString]>
  >
  children: z.ZodArray<LabelTspanSchema>
}>

export const labelTextSchema: LabelTextSchema = z.object({
  attrs: z.record(z.string(), z.union([z.null(), z.number(), z.string()])),
  children: z.array(labelTspanSchema),
})

export type FloorSchema = z.ZodObject<{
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

export type FloorsSchema = z.ZodArray<FloorSchema>

export const floorsSchema: FloorsSchema = z.array(floorSchema)

export type FloorsConfigSchema = z.ZodObject<{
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

export type LabelsSchema = z.ZodArray<LabelTextSchema>

export const labelsSchema: LabelsSchema = z.array(labelTextSchema)
