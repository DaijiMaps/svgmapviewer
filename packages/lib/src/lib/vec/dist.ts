import { hypot } from './main'
import { sub } from './sub'
import { type Vec } from './types'

export function dist<T extends Vec>(a: T, b: T): number {
  return hypot(sub(a, b))
}

export const distF =
  <T extends Vec>(b: T) =>
  (a: T): number =>
    dist(a, b)

export function qdist<T extends Vec>(a: T, b: T): number {
  return Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2)
}
