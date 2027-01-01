import type { SearchAddress, SearchInfo, SearchName } from './lib/address/types'
import type { GameConfig } from './lib/game/types'
import type { FloorsConfig } from './types/floor'
import type {
  OsmDataConfig,
  OsmRenderConfig,
  OsmSearchConfig,
} from './types/osm-map'
import type { UiConfig } from './types/ui-config'

import { type BoxBox } from './lib/box/prefixed'

// SvgMapViewerConfig

export interface SvgMapViewerConfig
  extends OsmDataConfig, OsmRenderConfig, OsmSearchConfig {
  root: string
  href: string
  base?: string
  width: number
  height: number
  origViewBox: BoxBox // XXX
  origBoundingBox?: BoxBox // XXX
  fontSize: number
  backgroundColor?: string
  title: string
  subtitle: string
  copyright: string
  zoomFactor: number
  searchAddresses?: readonly SearchAddress[]
  searchNames?: readonly SearchName[]
  searchInfos?: readonly SearchInfo[]
  floorsConfig?: FloorsConfig
  uiConfig?: UiConfig
  gameConfig?: GameConfig
}

export interface SvgMapViewerConfigOps {
  readonly isContainerRendered: () => boolean
  readonly isUiRendered: () => boolean
  readonly isMapRendered: () => boolean
}

// SvgMapViewerConfigUser

export type SvgMapViewerConfigUser = Partial<SvgMapViewerConfig>
export type SvgMapViewerConfigOpsUser = Partial<SvgMapViewerConfigOps>

export type CfgCb = (cfg: Readonly<SvgMapViewerConfig>) => SvgMapViewerConfig
