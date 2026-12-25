/* eslint-disable functional/no-return-void */
/* eslint-disable functional/no-mixed-types */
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
import { type Vec } from './lib/vec'
import { type Layout, type LayoutCoord } from './lib/viewer/layout/layout-types'

//// UI event

interface UiEvBase<E = EventTarget | null> {
  readonly currentTarget: E
  readonly timeStamp: number
  readonly stopPropagation: () => void
  readonly preventDefault: () => void
}

export type UiEvWheel = UiEvBase
export type UiEvAnimationEnd = UiEvBase

export interface UiEvScroll {
  readonly timeStamp: number
  readonly scrollLeft: number
  readonly scrollTop: number
  readonly scrollWidth: number
  readonly scrollHeight: number
  readonly clientWidth: number
  readonly clientHeight: number
}

export type UiEvTouchPoint = Vec & {
  readonly id: number
}
export type UiEvTouchList = readonly UiEvTouchPoint[]
export interface UiEvTouch extends UiEvBase {
  readonly touches: UiEvTouchList
  readonly changedTouches: UiEvTouchList
  readonly size: number
  readonly cursor: null | Vec
  readonly dist: null | number
}

export interface UiEvMouse extends UiEvBase {
  readonly pageX: number
  readonly pageY: number
}

//// layout

export type Z = -1 | 1

export type Dir = -1 | 0 | 1

export type Scroll = null | BoxBox

export interface HV {
  readonly h: Dir // -1 | 0 | 1 = left, none, right
  readonly v: Dir // -1 | 0 | 1 = top, none, bottom
  readonly th: number // angle (radian)
}

export interface Size {
  readonly width: number
  readonly height: number
}

export interface POI {
  readonly id: null | number
  readonly name: string | readonly string[]
  readonly coord: Vec
  readonly size: number
  readonly area?: number
  readonly fidx?: number
}

export interface Info {
  readonly title: string
}

export interface SearchSvgReq {
  readonly psvg: Vec
}

export interface SearchGeoReq {
  readonly pgeo: Vec
  readonly fidx: number
}

export interface SearchRes {
  readonly psvg: Vec
  readonly fidx: number
  readonly info: Readonly<Info>
}

export interface SearchData {
  readonly psvg: Vec
  readonly info: Readonly<Info>
  readonly layout: Readonly<LayoutCoord>
  readonly fidx: number
}

export interface LonLat {
  readonly lon: string
  readonly lat: string
}

export interface Range {
  readonly start: Vec
  readonly end: Vec
}

export interface AnimationMatrix {
  readonly from: Readonly<DOMMatrixReadOnly>
  readonly to: Readonly<DOMMatrixReadOnly>
  readonly origin: null | Vec
}

export interface ZoomInfo {
  readonly layout: Readonly<LayoutCoord>
  readonly zoom: number
  readonly q: null | AnimationMatrix
}

export interface Zoom {
  readonly p: null | Vec
  readonly z: Z
}

export interface ZoomSync {
  readonly p: Vec
  readonly s: number
}

export interface ResizeInfo {
  readonly layout: Readonly<Layout>
  readonly force: boolean
}

export interface FloorImage {
  readonly fidx: number
  readonly url: string
  readonly buf?: ArrayBuffer // Blob.create
}

////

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
  isContainerRendered: () => boolean
  isUiRendered: () => boolean
}

// UiConfig

export interface UiConfig {
  showGuides: boolean
  showRecenter?: boolean
  showRotate?: boolean
  fastZoom?: boolean
  showMiniMap?: boolean
  miniMap?: MiniMapConfig
}

export interface MiniMapConfig {
  areaPath?: string
  scale?: number
  zoomEps?: number
  frameStrokeWidth?: number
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

export interface OsmRenderConfig {
  readonly renderMap: OsmRenderMap
  readonly isMapRendered: () => boolean
  readonly getMapNames: OsmGetMapNames
  readonly getMapPaths: () => readonly Readonly<OsmMapPathOps>[]
  readonly getMapObjects: () => readonly Readonly<OsmMapObjects>[]
  readonly getMapSymbols: () => readonly Readonly<OsmMapSymbols>[]
  readonly getMapMarkers: () => readonly Readonly<OsmMapMarkers>[]
  readonly mapSvgStyle: string
  readonly cartoConfig?: OsmCartoConfig
}

export interface OsmSearchConfig {
  readonly osmSearchEntries: readonly Readonly<OsmSearchEntry>[] // XXX
  readonly getSearchEntries: OsmGetSearchEntries
  readonly getSearchInfo: OsmGetSearchInfo
  readonly getInfoByName?: (name: string) => Info | null
  readonly RenderInfo: RenderInfo
}

// Floor
// FloorsConfig
// LabelText
// LabelTspan

export type LabelsTexts = readonly LabelText[]
export type LabelsTspans = readonly LabelTspan[]
export type LabelsMap = Map<string, LabelsTexts>
export type LabelsRecord = Record<string, LabelsTexts>
export type LabelsArrayEntry = readonly [string, LabelsTexts]
export type LabelsArray = readonly LabelsArrayEntry[]

export interface Floor {
  readonly name: string
  readonly href?: string | URL
  readonly labels?: LabelsTexts
  readonly layers?: readonly string[]
}

export interface FloorsConfig {
  readonly initialFidx: number
  readonly floors: readonly Floor[]
  readonly layers?: readonly Pick<Floor, 'name' | 'href'>[]
  readonly labelsMap?: LabelsArray | LabelsRecord | LabelsMap
  readonly labelsCircleRadius?: number
  readonly labelsCircleStyle?: string
  readonly labelsStyle?: string
}

export interface LabelText {
  readonly attrs: Record<string, undefined | null | number | string>
  readonly children: LabelsTspans
}

export interface LabelTspan {
  readonly attrs: Record<string, undefined | null | number | string>
  readonly text: null | string
}

// SvgMapViewerConfigUser

export type SvgMapViewerConfigUser = Partial<SvgMapViewerConfig>

export type CfgCb = (cfg: Readonly<SvgMapViewerConfig>) => SvgMapViewerConfig
