import { hypot } from './main'
import { sub } from './sub'
import type { Vec } from './types'

export function distance(p: Vec, q: Vec): number {
  return hypot(sub(p, q))
}
