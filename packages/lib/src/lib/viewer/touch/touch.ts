import type { Dir } from '../../../types/dir'
import type {
  UiEvTouch,
  UiEvTouchList,
  UiEvTouchPoint,
} from '../../../types/ui-event'

import {
  vecDist,
  vecEq,
  vecMidpoint,
  type VecVec as Vec,
  type VecVecs as Vecs,
} from '../../vec/prefixed'

const TOUCH_LIMIT = 1 //XXX

export type VecsEntry = Readonly<[number, Vecs]>
export type VecsEntries = Readonly<readonly VecsEntry[]>
export type VecMap = ReadonlyMap<number, Vecs>

type Dists = readonly number[]

export type Touches = Readonly<{
  size: number
  cursor: null | Vec
  dists: Dists
  z: null | Dir
}>

function ord4(a: number, b: number, c: number, d: number): boolean {
  return a < b && b < c && c < d
}

function calcZoom([a, b, c, d]: Dists): null | Dir {
  if (!a || !b || !c || !d) return null
  if (ord4(a, b, c, d)) return -1 // zoom-in
  if (ord4(d, c, b, a)) return 1 // zoom-out
  return null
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
  return { ...touches, size, cursor }
}

export function handleTouchMove(
  touches: Touches,
  ev: Readonly<UiEvTouch>
): Touches {
  const size = ev.size
  if (ev.cursor === null || ev.dist === null) {
    return { ...touches, size }
  }
  const cursor = touches.cursor
  const dists = updateDists(touches.dists, ev.dist, TOUCH_LIMIT)
  const z = calcZoom(dists)
  return {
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
    size,
    cursor,
    dists,
    z,
  }
}

export function handleTouchCancel(
  touches: Touches,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _ev: Readonly<UiEvTouch>
): Touches {
  return touches
}

// eslint-disable-next-line functional/functional-parameters
export function resetTouches(): Touches {
  return {
    size: 0,
    cursor: null,
    dists: [],
    z: null,
  }
}

////

function calcTouches(touches: UiEvTouchList): {
  size: number
  cursor: null | Vec
  dist: null | number
} {
  const size = touches.length
  const p: Vec = touches[0]
  const q: Vec = touches[1]
  if (!p || !q || touches.length !== 2 || vecEq(p, q))
    return {
      size,
      cursor: null,
      dist: null,
    }
  const cursor = vecMidpoint([p, q])
  const dist = vecDist(p, q)
  return { size, cursor, dist }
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
  const { size, cursor, dist } = calcTouches(touches)
  return {
    currentTarget: ev.currentTarget,
    timeStamp: ev.timeStamp,
    stopPropagation: ev.stopPropagation.bind(ev),
    preventDefault: ev.preventDefault.bind(ev),
    touches,
    changedTouches,
    size,
    cursor,
    dist,
  }
}

////

export function calcScale(touches: Touches): number {
  const d0 = touches.dists[touches.dists.length - 1]
  const d = touches.dists[0]
  return d0 === undefined || d === undefined || d0 === 0 ? 1 : d / d0
}
