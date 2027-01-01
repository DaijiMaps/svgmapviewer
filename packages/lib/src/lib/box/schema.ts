import { z } from 'zod'

export type BoxSchema = z.ZodObject<{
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
