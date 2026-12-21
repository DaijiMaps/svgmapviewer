import type Flatbush from 'flatbush'
import * as flatbush from 'flatbush'

import { type Addresses, type Coords } from './resolve-json'

type Entries<T> = {
  [K in keyof T]: [K, T[K]]
}[keyof T][]

type AddressesEntries = Entries<Addresses>
type CoordsEntries = Entries<Coords>
type Indices = Map<number, string>
type Result = Record<string, string[]>

function makeFlatbush(addresses: AddressesEntries): {
  f: Flatbush
  indices: Indices
} {
  const f = new flatbush.default(addresses.length)
  const indices: Indices = new Map()
  for (const [a, { x, y }] of addresses) {
    const index = f.add(x, y, x, y)
    indices.set(index, a)
  }
  f.finish()
  return {
    f,
    indices,
  }
}

function makeResults(coords: CoordsEntries, f: Flatbush, indices: Indices) {
  const results: Result = {}
  for (const [n, points] of coords) {
    for (const { x, y } of points) {
      if (x === 0 && y === 0) {
        // empty coord
        continue
      }
      const neighbors = f.neighbors(x, y, 1)
      if (neighbors.length === 1) {
        const nearest = neighbors[0]
        const a = indices.get(nearest)
        if (a) {
          if (results[n] === undefined) {
            results[n] = [a]
          } else {
            results[n].push(a)
          }
        }
      } else {
        // not found - print error?
      }
    }
  }
  return results
}

export function resolve_shop_names(
  addresses_json: Addresses,
  coords_json: Coords
): Result {
  const addresses: AddressesEntries = Object.entries(addresses_json)
  const coords: CoordsEntries = Object.entries(coords_json)
  if (addresses.length == 0) {
    return {}
  }
  const { f, indices } = makeFlatbush(addresses)
  return makeResults(coords, f, indices)
}
