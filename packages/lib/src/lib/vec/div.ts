import { type Vec } from './types'

export function div<T extends Vec>(a: T, b: number | T): T {
  if (typeof b === 'number') {
    return { ...a, ...div(a, { x: b, y: b }) }
  }
  const x = a.x / b.x
  const y = a.y / b.y
  return { ...a, x, y }
}

export const divF =
  <T extends Vec>(b: T): ((_a: T) => Vec) =>
  (a: T) =>
    div(a, b)
