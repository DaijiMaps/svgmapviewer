import { z } from 'zod'

export const posSchema: z.ZodObject<{
  x: z.ZodNumber
  y: z.ZodNumber
}> = z.object({
  x: z.number(),
  y: z.number(),
})

const addrSchema: z.ZodString = z.string()

export const addrsSchema: z.ZodArray<z.ZodString> = z.array(addrSchema)

type FloorPosSchema = z.ZodObject<{
  coord: typeof posSchema
  fidx: z.ZodNumber
}>

const floorPosSchema: FloorPosSchema = z.object({
  coord: posSchema,
  fidx: z.number(),
})

export const nameSchema: z.ZodString = z.string() // z.union([z.string(), z.array(z.string())])

export const namesSchema: z.ZodRecord<z.ZodString, z.ZodString> = z.record(
  z.string(),
  nameSchema
)

export type AddressSchema = z.ZodObject<{
  coord: typeof posSchema
  fidx: z.ZodNumber
}>

export const addressSchema: AddressSchema = z.object({
  coord: posSchema,
  fidx: z.number(),
})

export const addressesSchema: z.ZodArray<AddressSchema> = z.array(addressSchema)

////

export type BaseInfoSchema = z.ZodObject<{
  title: z.ZodString
}>

export const baseInfoSchema: BaseInfoSchema = z.object({
  title: z.string(),
})

type SearchAddressSchema = z.ZodObject<{
  address: z.ZodString
  floorPos: FloorPosSchema
}>

const searchAddressSchema: SearchAddressSchema = z.object({
  address: addrSchema,
  floorPos: floorPosSchema,
})

type SearchNameSchema = z.ZodObject<{
  name: typeof nameSchema
  addresses: typeof addrsSchema
}>

const searchNameSchema: SearchNameSchema = z.object({
  name: nameSchema,
  addresses: addrsSchema,
})

type SearchInfoSchema = z.ZodObject<{
  name: typeof nameSchema
  info: typeof baseInfoSchema
}>

const searchInfoSchema: SearchInfoSchema = z.object({
  name: nameSchema,
  info: baseInfoSchema,
})

export const searchAddressesSchema: z.ZodArray<typeof searchAddressSchema> =
  z.array(searchAddressSchema)

export const searchNamesSchema: z.ZodArray<typeof searchNameSchema> =
  z.array(searchNameSchema)

export const searchInfosSchema: z.ZodArray<typeof searchInfoSchema> =
  z.array(searchInfoSchema)
