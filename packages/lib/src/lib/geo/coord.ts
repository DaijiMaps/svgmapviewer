import type { VecVec } from '../vec/prefixed'
import type { MapCoord } from './data-types'

export function svg2geo(mapCoord: Readonly<MapCoord>, psvg: VecVec): VecVec {
  return mapCoord.conv !== undefined
    ? mapCoord.conv.svg2geo(psvg)
    : mapCoord.matrix !== undefined && !mapCoord.direct
      ? mapCoord.matrix.inverse().transformPoint(psvg)
      : psvg
}

export function geo2svg(mapCoord: Readonly<MapCoord>, pgeo: VecVec): VecVec {
  return mapCoord.conv !== undefined
    ? mapCoord.conv.geo2svg(pgeo)
    : mapCoord.matrix !== undefined && !mapCoord.direct
      ? mapCoord.matrix.transformPoint(pgeo)
      : pgeo
}
