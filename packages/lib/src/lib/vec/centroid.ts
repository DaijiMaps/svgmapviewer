import type { Vec } from './types'

import { add } from './add'
import { div } from './div'
import { zero } from './main'

export function centroid(points: readonly Vec[]): Vec {
  const s = points.reduce((acc, p) => add(acc, p), zero)
  return div(s, points.length)
}
