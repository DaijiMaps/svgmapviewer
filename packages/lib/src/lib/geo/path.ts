import { type V } from '../tuple'
import { vecFromV, type VecConv, type VecVec } from '../vec/prefixed'
import {
  type Line,
  type MultiLineString,
  type MultiPolygon,
} from './path-types'

export function lineToPathD(m: VecConv): (vs: Readonly<Line>) => string {
  return function (vs: Readonly<Line>): string {
    return (
      l(vs, m)
        // XXX truncate coord (1234.5678 to 1234.56)
        .replaceAll(/([.]\d\d)\d*/g, '$1')
    )
  }
}

export function multiLineStringToPathD(
  m: VecConv
): (vss: Readonly<MultiLineString>) => string {
  return function (vss: Readonly<MultiLineString>): string {
    return (
      vss
        .map((vs) => l(vs, m))
        .join('')
        // XXX truncate coord (1234.5678 to 1234.56)
        .replaceAll(/([.]\d\d)\d*/g, '$1')
    )
  }
}

export function multiPolygonToPathD(
  m: VecConv
): (vsss: Readonly<MultiPolygon>) => string {
  return function (vsss: Readonly<MultiPolygon>): string {
    return (
      vsss
        .map((vss) => vss.map((vs) => a(vs, m)).join(''))
        .join('')
        // XXX truncate coord (1234.5678 to 1234.56)
        .replaceAll(/([.]\d\d)\d*/g, '$1')
    )
  }
}

function a(vs: Readonly<V[]>, m: VecConv): string {
  const v0 = vecFromV(vs[0])

  return (
    `M${s(m(v0))}` +
    vs
      .slice(1, -1)
      .map(vecFromV)
      .map((v) => `L${s(m(v))}`) +
    'Z'
  )
}

function l(vs: Readonly<V[]>, m: VecConv): string {
  const v0 = vecFromV(vs[0])

  return (
    `M${s(m(v0))}` +
    vs
      .slice(1)
      .map(vecFromV)
      .map((v) => `L${s(m(v))}`)
  )
}

function s({ x, y }: VecVec): string {
  return `${x},${y}`
}
