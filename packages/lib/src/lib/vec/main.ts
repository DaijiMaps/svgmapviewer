import type { Vec } from './types'

//import { type ReadonlyDeep } from 'type-fest'
//import { type V } from '../tuple'
import { scale } from './scale'

type V = [number, number]

function vec(x: number, y: number): Vec {
  return { x, y }
}

const zero: Vec = vec(0, 0)
const one: Vec = vec(1, 1)

function fromV([x, y]: Readonly<V>): Vec {
  return { x, y }
}

function toV({ x, y }: Vec): V {
  return [x, y]
}

function eq(a: Vec, b: Vec): boolean {
  return a.x === b.x && a.y === b.y
}

function dot(a: Vec, b: Vec): number {
  return a.x * b.x + a.y * b.y
}

function cross(a: Vec, b: Vec): number {
  return a.x * b.y - a.y * b.x
}

function sq(a: Vec): number {
  return a.x * a.x + a.y * a.y
}

function apply(p: Vec, a: number, b: number, c: number, d: number): Vec {
  return vec(a * p.x + c * p.y, b * p.x + d * p.y)
}

function solve(
  p: Vec,
  a: number,
  b: number,
  c: number,
  d: number,
  det: number
): Vec {
  const invDet = 1 / det
  return scale(vec(d * p.x - b * p.y, a * p.y - c * p.x), invDet)
}

function hypot(a: Vec): number {
  return Math.hypot(a.x, a.y)
}

/* DOMPoint -> Vec */
function transform(a: Vec, m: DOMMatrixReadOnly): Vec {
  const { x, y } = m.transformPoint(a)
  return vec(x, y)
}

export {
  fromV,
  one,
  toV,
  vec,
  zero,
  eq,
  dot,
  cross,
  sq,
  apply,
  solve,
  hypot,
  transform,
}
