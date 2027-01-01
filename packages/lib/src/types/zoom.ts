import type { VecVec } from '../lib/vec/prefixed'
import type { LayoutCoord } from '../lib/viewer/layout/coord'

export type Z = -1 | 1

export interface AnimationMatrix {
  readonly from: Readonly<DOMMatrixReadOnly>
  readonly to: Readonly<DOMMatrixReadOnly>
  readonly origin: null | VecVec
}

export interface ZoomInfo {
  readonly layout: Readonly<LayoutCoord>
  readonly zoom: number
  readonly q: null | AnimationMatrix
}

export interface Zoom {
  readonly p: null | VecVec
  readonly z: Z
}

export interface ZoomSync {
  readonly p: VecVec
  readonly s: number
}
