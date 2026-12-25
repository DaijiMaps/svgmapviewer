import type { VecVec } from '../vec/prefixed'

export type Point = VecVec
export type Points = readonly Point[]
export type Ref = Readonly<{ svg: Point; geo: Point }>
export type Refs = readonly Ref[]
export type RefPair = readonly [Ref, Ref]
export type Key = keyof Ref

export type Ctx = Readonly<{
  power: number
  refs: Refs
  globalMatrixFrom: Record<Key, DOMMatrixReadOnly>
}>
