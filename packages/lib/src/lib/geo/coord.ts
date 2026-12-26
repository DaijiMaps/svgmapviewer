import type { VecVec } from '../vec/prefixed'
import type { MapCoord } from './data-types'

export function geo2svg(
  { conv, direct, matrix }: Readonly<MapCoord>,
  pgeo: VecVec
): VecVec {
  return conv !== undefined
    ? conv.geo2svg(pgeo)
    : matrix !== undefined && !direct
      ? matrix.transformPoint(pgeo)
      : pgeo
}

export function svg2geo(
  { conv, direct, matrix }: Readonly<MapCoord>,
  psvg: VecVec
): VecVec {
  return conv !== undefined
    ? conv.svg2geo(psvg)
    : matrix !== undefined && !direct
      ? matrix.inverse().transformPoint(psvg)
      : psvg
}
