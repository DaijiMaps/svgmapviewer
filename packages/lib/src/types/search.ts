import type { VecVec } from '../lib/vec/prefixed'
import type { LayoutCoord } from '../lib/viewer/layout/coord'
import type { Info } from './info'

export interface SearchSvgReq {
  readonly psvg: VecVec
}

export interface SearchGeoReq {
  readonly pgeo: VecVec
  readonly fidx: number
}

export interface SearchRes {
  readonly psvg: VecVec
  readonly fidx: number
  readonly info: Readonly<Info>
}

export interface SearchData {
  readonly psvg: VecVec
  readonly info: Readonly<Info>
  readonly layout: Readonly<LayoutCoord>
  readonly fidx: number
}
