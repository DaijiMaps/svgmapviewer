import { Array, pipe, Result } from 'effect'

import type { Dir, UiEvTouch, UiEvTouchPoint } from '../../../types'
import { isUndefined } from '../../utils'
import {
  vecAngle,
  vecDist,
  vecMidpoint,
  type VecVec as Vec,
  type VecVecs as Vecs,
} from '../../vec/prefixed'

export type VecsEntry = Readonly<[number, Vecs]>
export type VecsEntries = Readonly<readonly VecsEntry[]>
export type VecMap = ReadonlyMap<number, Vecs>

type Dists = readonly number[]

export type Touches = Readonly<{
  size: number
  cursor: null | Vec
  dists: Dists
  z: null | Dir
  horizontal: null | boolean
}>

function calcZoom([d0, d1, d2, d3]: Dists): null | Dir {
  return isUndefined(d0) ||
    isUndefined(d1) ||
    isUndefined(d2) ||
    isUndefined(d3)
    ? null
    : d0 < d1 && d1 < d2 && d2 < d3 // zoom-in
      ? -1
      : d0 > d1 && d1 > d2 && d2 > d3 // zoom-out
        ? 1
        : null
}

function updateDists(dists: Dists, d: number, limit: number): Dists {
  const prev = dists.length > 0 ? dists[0] : d
  const l = Math.pow(prev - d, 2)
  return dists.length === 0 || l > limit / 10 ? [d, ...dists] : dists
}

export function vecsToPoints(vecs: VecMap): Readonly<Vecs> {
  return pipe(
    vecs.values(),
    Array.fromIterable,
    Array.filterMap((vs) =>
      vs.length === 0 ? Result.failVoid : Result.succeed(vs[0])
    )
  )
}

export function handleTouchStart(
  touches: Touches,
  ev: Readonly<UiEvTouch>
): Touches {
  const size = ev.size
  const cursor = ev.cursor
  const horizontal = ev.angle === null ? null : Math.abs(ev.angle) < 0.5
  return { ...touches, size, cursor, horizontal }
}

export function handleTouchMove(
  touches: Touches,
  ev: Readonly<UiEvTouch>,
  limit: number
): Touches {
  const size = ev.size
  if (ev.cursor === null || ev.dist === null) {
    return { ...touches, size }
  }
  const cursor = touches.cursor
  const dists = updateDists(touches.dists, ev.dist, limit)
  const z = calcZoom(dists)
  return {
    size,
    cursor,
    dists,
    z,
    horizontal: touches.horizontal,
  }
}

export function handleTouchEnd(
  touches: Touches,
  ev: Readonly<UiEvTouch>
): Touches {
  const size = ev.size
  const cursor = ev.cursor
  return {
    size,
    cursor,
    dists: ev.touches.length === 0 ? [] : touches.dists,
    z: ev.touches.length === 0 ? null : touches.z,
    horizontal: touches.horizontal,
  }
}

// eslint-disable-next-line functional/functional-parameters
export function resetTouches(): Touches {
  return {
    size: 0,
    cursor: null,
    dists: [],
    z: null,
    horizontal: null,
  }
}

export function discardTouches(touches: Touches): Touches {
  return { ...touches, dists: [], z: null }
}

export function isMultiTouch(touches: Touches): boolean {
  return touches.size >= 2
}

export function isMultiTouchEnding(touches: Touches): boolean {
  return touches.size === 0
}

function p2v(p: UiEvTouchPoint): Vec {
  return { x: p.clientX, y: p.clientY }
}

export function calcTouches(touches: UiEvTouch['touches']): {
  size: number
  cursor: null | Vec
  dist: null | number
  angle: null | number
} {
  const size = touches.length
  if (touches.length !== 2)
    return {
      size,
      cursor: null,
      dist: null,
      angle: null,
    }
  const p = p2v(touches[0])
  const q = p2v(touches[1])
  const cursor = vecMidpoint([p, q])
  const dist = vecDist(p, q)
  const angle = vecAngle(p, q)
  return { size, cursor, dist, angle }
}
