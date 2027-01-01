import type { Vec } from './types'

import { hypot } from './main'
import { sub } from './sub'

export function distance(p: Vec, q: Vec): number {
  return hypot(sub(p, q))
}
