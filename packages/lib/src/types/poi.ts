import type { VecVec } from '../lib/vec/prefixed'

export interface POI {
  readonly id: null | number
  readonly name: string | readonly string[]
  readonly coord: VecVec
  readonly size: number
  readonly area?: number
  readonly fidx?: number
}
