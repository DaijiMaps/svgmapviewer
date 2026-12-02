import { Array, Option, pipe, Result } from 'effect'

import type { Dir, UiEvTouch } from '../../../types'
//import { type ReadonlyDeep } from 'type-fest'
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
  vecs: VecMap
  points: Vecs
  cursor: null | Vec
  dists: Dists
  z: null | Dir
  horizontal: null | boolean
}>

function concatVecs(a: VecMap, b: VecMap): VecMap {
  return pipe(
    Array.appendAll(a.entries(), b.entries()),
    Array.reduce(new Map<number, Vecs>(), (acc, [id, vs]) => {
      const prev = Option.fromUndefinedOr(acc.get(id))
      const next = Option.isSome(prev) ? Array.appendAll(prev.value, vs) : vs
      return new Map(acc).set(id, next)
    })
  )
}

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

function pointsToCursor(points: Readonly<Vecs>): null | Vec {
  return points.length < 2 ? null : vecMidpoint(points)
}

function changesToEntries(ev: Readonly<UiEvTouch>): VecsEntries {
  return pipe(
    ev.changedTouches,
    Array.map((t): [number, Vecs] => [
      t.identifier,
      [{ x: t.clientX, y: t.clientY }],
    ])
  )
}

function changesToVecs(ev: Readonly<UiEvTouch>): VecMap {
  return new Map(changesToEntries(ev))
}

export function handleTouchStart(
  touches: Touches,
  ev: Readonly<UiEvTouch>
): Touches {
  const vecs = concatVecs(touches.vecs, changesToVecs(ev))
  const points = vecsToPoints(vecs)
  const cursor = pointsToCursor(points)

  const horizontal =
    points.length !== 2 ? null : Math.abs(vecAngle(points[0], points[1])) < 0.5

  return { ...touches, vecs, points, cursor, horizontal }
}

export function handleTouchMove(
  touches: Touches,
  ev: Readonly<UiEvTouch>,
  limit: number
): Touches {
  const changes = changesToVecs(ev)
  const vecs: VecMap = new Map(
    pipe(
      touches.vecs.entries(),
      Array.fromIterable,
      Array.map(([id, ovs]) => [
        id,
        ((vs) => (Option.isSome(vs) ? Array.appendAll(vs.value, ovs) : ovs))(
          Option.fromUndefinedOr(changes.get(id))
        ),
      ])
    )
  )
  const points = vecsToPoints(vecs)
  if (ev.cursor === null || ev.dist === null) {
    return { ...touches, vecs, points }
  }
  const cursor = touches.cursor
  const dists = updateDists(touches.dists, ev.dist, limit)
  const z = calcZoom(dists)
  return {
    vecs,
    points,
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
  const changes = changesToVecs(ev)
  const vecs: VecMap = new Map(
    pipe(
      touches.vecs.entries(),
      Array.fromIterable,
      Array.filterMap(([k, v]) =>
        // IDs in TouchEnd changedTouches => disappearing IDs
        changes.has(k) ? Result.failVoid : Result.succeed([k, v] as const)
      )
    )
  )
  const points = vecsToPoints(vecs)
  const cursor = pointsToCursor(points)
  return {
    vecs,
    points,
    cursor,
    dists: vecs.size === 0 ? [] : touches.dists,
    z: vecs.size === 0 ? null : touches.z,
    horizontal: touches.horizontal,
  }
}

// eslint-disable-next-line functional/functional-parameters
export function resetTouches(): Touches {
  return {
    vecs: new Map(),
    points: [],
    cursor: null,
    dists: [],
    z: null,
    horizontal: null,
  }
}

export function discardTouches(touches: Touches): Touches {
  const vecs: VecMap = new Map(
    pipe(
      touches.vecs.entries(),
      Array.fromIterable,
      Array.map(([id, ovs]) => [
        id,
        ((v) => (Option.isSome(v) ? [v.value] : []))(
          Option.fromUndefinedOr(ovs[0])
        ),
      ])
    )
  )
  return { ...touches, vecs, dists: [], z: null }
}

export function isMultiTouch(touches: Touches): boolean {
  return touches.vecs.size >= 2
}

export function isMultiTouchEnding(touches: Touches): boolean {
  return touches.vecs.size === 0
}

export function calcTouches(touches: UiEvTouch['touches']): {
  cursor: null | Vec
  dist: null | number
} {
  if (touches.length !== 2)
    return {
      cursor: null,
      dist: null,
    }
  const p = { x: touches[0].clientX, y: touches[0].clientY }
  const q = { x: touches[1].clientX, y: touches[1].clientY }
  const cursor = vecMidpoint([p, q])
  const dist = vecDist(p, q)
  return { cursor, dist }
}
