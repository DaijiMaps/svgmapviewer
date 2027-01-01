import { z } from 'zod'

import {
  searchAddressesSchema,
  searchInfosSchema,
  searchNamesSchema,
} from './lib/address/types-schema'
import { boxSchema, type BoxSchema } from './lib/box/schema'
import { gameConfigSchema } from './lib/game/types-schema'
import {} from './lib/geo/data-types-schema'
import {
  floorsConfigSchema,
  type FloorsConfigSchema,
} from './types/floor-schema'
import { type UiConfigSchema, uiConfigSchema } from './types/ui-config-schema'

// svgMapViewerConfigSchema

type SvgMapViewerConfigSchema = z.ZodObject<{
  root: z.ZodString
  href: z.ZodString
  width: z.ZodNumber
  height: z.ZodNumber
  origViewBox: BoxSchema // XXX
  origBoundingBox: z.ZodOptional<BoxSchema> // XXX
  fontSize: z.ZodNumber
  backgroundColor: z.ZodOptional<z.ZodString>
  title: z.ZodString
  subtitle: z.ZodString
  copyright: z.ZodString
  zoomFactor: z.ZodNumber
  searchAddresses: z.ZodOptional<typeof searchAddressesSchema>
  searchNames: z.ZodOptional<typeof searchNamesSchema>
  searchInfos: z.ZodOptional<typeof searchInfosSchema>
  floorsConfig: z.ZodOptional<FloorsConfigSchema>
  uiConfig: z.ZodOptional<UiConfigSchema>
  gameConfig: z.ZodOptional<typeof gameConfigSchema>
}>

export const svgMapViewerConfigSchema: SvgMapViewerConfigSchema = z.object({
  root: z.string(),
  href: z.string(),
  width: z.number(),
  height: z.number(),
  origViewBox: boxSchema, // XXX
  origBoundingBox: boxSchema.optional(), // XXX
  fontSize: z.number(),
  backgroundColor: z.string().optional(),
  title: z.string(),
  subtitle: z.string(),
  copyright: z.string(),
  zoomFactor: z.number(),
  searchAddresses: searchAddressesSchema.optional(),
  searchNames: searchNamesSchema.optional(),
  searchInfos: searchInfosSchema.optional(),
  floorsConfig: floorsConfigSchema.optional(),
  uiConfig: uiConfigSchema.optional(),
  gameConfig: gameConfigSchema.optional(),
  //isContainerRendered: () => boolean
  //isUiRendered: () => boolean
})

type SvgMapViewerConfigUserSchema = z.ZodObject<{
  root: z.ZodOptional<z.ZodString>
  href: z.ZodOptional<z.ZodString>
  width: z.ZodOptional<z.ZodNumber>
  height: z.ZodOptional<z.ZodNumber>
  origViewBox: z.ZodOptional<BoxSchema> // XXX
  origBoundingBox: z.ZodOptional<z.ZodOptional<BoxSchema>> // XXX
  fontSize: z.ZodOptional<z.ZodNumber>
  backgroundColor: z.ZodOptional<z.ZodOptional<z.ZodString>>
  title: z.ZodOptional<z.ZodString>
  subtitle: z.ZodOptional<z.ZodString>
  copyright: z.ZodOptional<z.ZodString>
  zoomFactor: z.ZodOptional<z.ZodNumber>
  searchAddresses: z.ZodOptional<z.ZodOptional<typeof searchAddressesSchema>>
  searchNames: z.ZodOptional<z.ZodOptional<typeof searchNamesSchema>>
  searchInfos: z.ZodOptional<z.ZodOptional<typeof searchInfosSchema>>
  floorsConfig: z.ZodOptional<z.ZodOptional<FloorsConfigSchema>>
  uiConfig: z.ZodOptional<z.ZodOptional<UiConfigSchema>>
  gameConfig: z.ZodOptional<z.ZodOptional<typeof gameConfigSchema>>
}>

export const svgMapViewerConfigUserSchema: SvgMapViewerConfigUserSchema =
  svgMapViewerConfigSchema.partial()

////

export {
  addressSchema,
  addrsSchema,
  namesSchema,
  posSchema,
} from './lib/address/types-schema'
export { floorsConfigSchema, labelsSchema } from './types/floor-schema'
export { mapCoordSchema } from './lib/geo/data-types-schema'
