import type { LabelText } from '../../../types/floor'
import type { BoxBox } from '../../box/prefixed'
import type { Cb } from '../../cb'

export type FloorProps = Readonly<{
  origViewBox: BoxBox
  names: readonly string[]
  onAnimationEnd?: Cb
  labels?: readonly LabelText[]
  suffix?: string
}>

export type FloorLabelsProps = Readonly<{
  fidx: number
  labels?: readonly LabelText[]
  suffix?: string
}>
