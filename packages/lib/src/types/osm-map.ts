import type { ReactNode } from 'react'

import type { SearchAddress } from '../lib/address'
import type { BoxBox } from '../lib/box/prefixed'
import type {
  OsmCartoConfig,
  OsmMapMarkers,
  OsmMapObjects,
  OsmMapPathOps,
  OsmMapSymbols,
} from '../lib/carto'
import type {
  MapCoord,
  OsmMapData,
  OsmMapMap,
  OsmSearchEntry,
} from '../lib/geo'
import type { FloorsConfig } from './/floor'
import type { POI } from './/poi'
import type { Info } from './info'

export interface OsmSearchProps {
  readonly mapData: Readonly<OsmMapData>
  readonly osmSearchEntries: readonly Readonly<OsmSearchEntry>[]
  readonly cartoConfig?: Readonly<OsmCartoConfig>
}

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
