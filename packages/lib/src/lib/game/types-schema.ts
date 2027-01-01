import { z } from 'zod'

const sortSchema: z.ZodObject<
  {
    type: z.ZodLiteral<'Sort'>
    id: z.ZodNumber
    answer: z.ZodString
    pad: z.ZodString
  },
  z.core.$strip
> = z.object({
  type: z.literal('Sort'),
  id: z.number(),
  answer: z.string(),
  pad: z.string(),
})

const pickSchema: z.ZodObject<
  {
    type: z.ZodLiteral<'Pick'>
    id: z.ZodNumber
    chars: z.ZodArray<z.ZodString>
  },
  z.core.$strip
> = z.object({
  type: z.literal('Pick'),
  id: z.number(),
  chars: z.array(z.string()),
})

export const quizConfigSchema: z.ZodDiscriminatedUnion<
  [typeof sortSchema, typeof pickSchema],
  'type'
> = z.discriminatedUnion('type', [sortSchema, pickSchema])

export const gameConfigSchema: z.ZodObject<{
  quizzes: z.ZodArray<typeof quizConfigSchema>
}> = z.object({
  quizzes: z.array(quizConfigSchema),
})
