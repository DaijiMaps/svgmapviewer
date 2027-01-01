import { z } from 'zod'

export const miniMapSchema: z.ZodObject<{
  areaPath: z.ZodOptional<z.ZodString>
  scale: z.ZodOptional<z.ZodNumber>
  zoomEps: z.ZodOptional<z.ZodNumber>
  frameStrokeWidth: z.ZodOptional<z.ZodNumber>
}> = z.object({
  areaPath: z.string().optional(),
  scale: z.number().optional(),
  zoomEps: z.number().optional(),
  frameStrokeWidth: z.number().optional(),
})

export const uiConfigSchema: z.ZodObject<{
  showGuides: z.ZodBoolean
  showRecenter: z.ZodOptional<z.ZodBoolean>
  showRotate: z.ZodOptional<z.ZodBoolean>
  fastZoom: z.ZodOptional<z.ZodBoolean>
  showMiniMap: z.ZodOptional<z.ZodBoolean>
  miniMap: z.ZodOptional<typeof miniMapSchema>
}> = z.object({
  showGuides: z.boolean(),
  showRecenter: z.boolean().optional(),
  showRotate: z.boolean().optional(),
  fastZoom: z.boolean().optional(),
  showMiniMap: z.boolean().optional(),
  miniMap: miniMapSchema.optional(),
})
