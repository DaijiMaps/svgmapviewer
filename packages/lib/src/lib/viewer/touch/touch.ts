import type {
  Dir,
  UiEvTouch,
  UiEvTouchList,
  UiEvTouchPoint,
} from '../../../types'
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
    ...touches,
    size,
    cursor,
    dists,
    z,
  }
}

export function handleTouchEnd(
  touches: Touches,
  ev: Readonly<UiEvTouch>
): Touches {
  const size = ev.size
  const cursor = ev.cursor
  const dists = ev.touches.length === 0 ? [] : touches.dists
  const z = ev.touches.length === 0 ? null : touches.z
  return {
    ...touches,
    size,
    cursor,
    dists,
    z,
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

////

function calcTouches(touches: UiEvTouchList): {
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
  const p: Vec = touches[0]
  const q: Vec = touches[1]
  const cursor = vecMidpoint([p, q])
  const dist = vecDist(p, q)
  const angle = vecAngle(p, q)
  return { size, cursor, dist, angle }
}

// Pick<Touch | React.Touch, 'identifier' | 'clientX' | 'clientY'>
interface T {
  readonly identifier: number
  readonly clientX: number
  readonly clientY: number
}

export function t2p(t: Readonly<T>): UiEvTouchPoint {
  return {
    id: t.identifier,
    x: t.clientX,
    y: t.clientY,
  }
}

export function copyTouchEvent(
  ev: Readonly<TouchEvent | React.TouchEvent>
): UiEvTouch {
  const touches = Array.from(ev.touches, t2p)
  const changedTouches = Array.from(ev.changedTouches, t2p)
  const { size, cursor, dist, angle } = calcTouches(touches)
  return {
    currentTarget: ev.currentTarget,
    timeStamp: ev.timeStamp,
    stopPropagation: ev.stopPropagation,
    preventDefault: ev.preventDefault,
    touches,
    changedTouches,
    size,
    cursor,
    dist,
    angle,
  }
}
