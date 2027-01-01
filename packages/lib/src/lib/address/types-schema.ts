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

const floorPosSchema: z.ZodObject<{
  coord: typeof posSchema
  fidx: z.ZodNumber
}> = z.object({
  coord: posSchema,
  fidx: z.number(),
})

export const nameSchema: z.ZodString = z.string() // z.union([z.string(), z.array(z.string())])

export const namesSchema: z.ZodRecord<z.ZodString, z.ZodString> = z.record(
  z.string(),
  nameSchema
)

export const addressSchema: z.ZodObject<{
  coord: typeof posSchema
  fidx: z.ZodNumber
}> = z.object({
  coord: posSchema,
  fidx: z.number(),
})

export const addressesSchema: z.ZodObject<{
  coord: typeof posSchema
  fidx: z.ZodNumber
}> = addressSchema

////

export const baseInfoSchema: z.ZodObject<{
  title: z.ZodString
}> = z.object({
  title: z.string(),
})

const searchAddressSchema: z.ZodObject<{
  address: z.ZodString
  floorPos: typeof floorPosSchema
}> = z.object({
  address: addrSchema,
  floorPos: floorPosSchema,
})

const searchNameSchema: z.ZodObject<{
  name: typeof nameSchema
  addresses: typeof addrsSchema
}> = z.object({
  name: nameSchema,
  addresses: addrsSchema,
})

const searchInfoSchema: z.ZodObject<{
  name: typeof nameSchema
  info: typeof baseInfoSchema
}> = z.object({
  name: nameSchema,
  info: baseInfoSchema,
})

export const searchAddressesSchema: z.ZodArray<typeof searchAddressSchema> =
  z.array(searchAddressSchema)

export const searchNamesSchema: z.ZodArray<typeof searchNameSchema> =
  z.array(searchNameSchema)

export const searchInfosSchema: z.ZodArray<typeof searchInfoSchema> =
  z.array(searchInfoSchema)
