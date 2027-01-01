import { z } from 'zod'

export type MiniMapSchema = z.ZodObject<{
  areaPath: z.ZodOptional<z.ZodString>
  scale: z.ZodOptional<z.ZodNumber>
  zoomEps: z.ZodOptional<z.ZodNumber>
  frameStrokeWidth: z.ZodOptional<z.ZodNumber>
}>

export const miniMapSchema: MiniMapSchema = z.object({
  areaPath: z.string().optional(),
  scale: z.number().optional(),
  zoomEps: z.number().optional(),
  frameStrokeWidth: z.number().optional(),
})

export type UiConfigSchema = z.ZodObject<{
  showGuides: z.ZodBoolean
  showRecenter: z.ZodOptional<z.ZodBoolean>
  showRotate: z.ZodOptional<z.ZodBoolean>
  fastZoom: z.ZodOptional<z.ZodBoolean>
  showMiniMap: z.ZodOptional<z.ZodBoolean>
  miniMap: z.ZodOptional<MiniMapSchema>
}>

export const uiConfigSchema: UiConfigSchema = z.object({
  showGuides: z.boolean(),
  showRecenter: z.boolean().optional(),
  showRotate: z.boolean().optional(),
  fastZoom: z.boolean().optional(),
  showMiniMap: z.boolean().optional(),
  miniMap: miniMapSchema.optional(),
})
