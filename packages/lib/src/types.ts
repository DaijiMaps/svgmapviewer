import type { ReactNode } from 'react'

import type { SearchAddress, SearchInfo, SearchName } from './lib/address/types'
import { type BoxBox } from './lib/box/prefixed'
import { type OsmCartoConfig } from './lib/carto'
import {
  type OsmMapMarkers,
  type OsmMapObjects,
  type OsmMapPathOps,
  type OsmMapSymbols,
} from './lib/carto/types'
import type { GameConfig } from './lib/game/types'
import {
  type MapCoord,
  type OsmMapData,
  type OsmMapMap,
} from './lib/geo/data-types'
import { type OsmSearchEntry } from './lib/geo/search-types'
import type { FloorsConfig } from './types/floor'
import type { Info } from './types/info'
import type { POI } from './types/poi'
import type { UiConfig } from './types/ui-config'

//// layout

export interface OsmSearchProps {
  readonly mapData: Readonly<OsmMapData>
  readonly osmSearchEntries: readonly Readonly<OsmSearchEntry>[]
  readonly cartoConfig?: Readonly<OsmCartoConfig>
}

////

export type RenderAssets = () => ReactNode

export interface OsmRenderMapProps {
  readonly data: Readonly<OsmDataConfig>
  readonly render: Readonly<OsmRenderConfig>
  readonly carto?: Readonly<OsmCartoConfig>
  readonly floors?: Readonly<FloorsConfig>
  readonly suffix?: Readonly<string>
  readonly fixed?: Readonly<boolean>
  readonly simple?: Readonly<boolean>
}

export type OsmRenderMap = (props: Readonly<OsmRenderMapProps>) => ReactNode

export type OsmGetMapNames = (
  props: Readonly<OsmRenderMapProps>
) => readonly POI[]

export type OsmGetSearchEntries = (
  props: Readonly<OsmSearchProps>
) => readonly SearchAddress[] | Promise<readonly SearchAddress[]>

export type OsmGetSearchInfo = (
  res: Readonly<SearchAddress>,
  mapMap?: Readonly<OsmMapMap>,
  entries?: readonly Readonly<OsmSearchEntry>[]
) => null | Info | Promise<null | Info>

export interface RenderInfoProps {
  readonly info: Info
}

export type RenderInfo = (props: Readonly<RenderInfoProps>) => ReactNode

////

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

// OsmDataConfig
// OsmRenderConfig
// OsmSearchConfig

export interface OsmDataConfig {
  readonly origViewBox: BoxBox // XXX
  readonly mapData: OsmMapData
  readonly mapMap: OsmMapMap
  readonly mapCoord: MapCoord
}

export interface OsmRenderOps {
  readonly renderMap: OsmRenderMap
  //readonly isMapRendered: () => boolean
  readonly getMapNames: OsmGetMapNames
  readonly getMapPaths: () => readonly Readonly<OsmMapPathOps>[]
  readonly getMapObjects: () => readonly Readonly<OsmMapObjects>[]
  readonly getMapSymbols: () => readonly Readonly<OsmMapSymbols>[]
  readonly getMapMarkers: () => readonly Readonly<OsmMapMarkers>[]
}

export interface OsmRenderConfig extends OsmRenderOps {
  readonly mapSvgStyle: string
  readonly cartoConfig?: OsmCartoConfig
}

export interface OsmSearchOps {
  readonly getSearchEntries: OsmGetSearchEntries
  readonly getSearchInfo: OsmGetSearchInfo
  readonly getInfoByName?: (name: string) => Info | null
  readonly RenderInfo: RenderInfo
}

export interface OsmSearchConfig extends OsmSearchOps {
  readonly osmSearchEntries: readonly Readonly<OsmSearchEntry>[] // XXX
}

// SvgMapViewerConfigUser

export type SvgMapViewerConfigUser = Partial<SvgMapViewerConfig>
export type SvgMapViewerConfigOpsUser = Partial<SvgMapViewerConfigOps>

export type CfgCb = (cfg: Readonly<SvgMapViewerConfig>) => SvgMapViewerConfig
