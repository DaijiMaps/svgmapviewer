import { z } from 'zod'

export const vecSchema: z.ZodObject<{
  x: z.ZodNumber
  y: z.ZodNumber
}> = z.object({
  x: z.number(),
  y: z.number(),
})
