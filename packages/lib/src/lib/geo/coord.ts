import type { SvgMapViewerConfig } from '../../types'
import { vecTransform, type VecVec } from '../vec/prefixed'
import type { MapCoordConv } from './data-types'
import type { MapCoord } from './data-types'
import {
  estimateGeoFromSvg,
  estimateSvgFromGeo,
  makeEstimateContext,
} from './estimate'

export function geo2svg({ conv }: Readonly<MapCoord>, pgeo: VecVec): VecVec {
  return conv !== undefined ? conv.geo2svg(pgeo) : pgeo
}

export function svg2geo({ conv }: Readonly<MapCoord>, psvg: VecVec): VecVec {
  return conv !== undefined ? conv.svg2geo(psvg) : psvg
}

export function configGeoCoord(
  cfg: Readonly<SvgMapViewerConfig>
): SvgMapViewerConfig {
  const estimate = cfg.mapCoord.estimate
  if (estimate) {
    const ctx = makeEstimateContext(estimate.refs, estimate.power)
    const conv: MapCoordConv = {
      geo2svg: (p: VecVec) => estimateSvgFromGeo(ctx, p),
      svg2geo: (p: VecVec) => estimateGeoFromSvg(ctx, p),
    }
    return { ...cfg, mapCoord: { ...cfg.mapCoord, conv } }
  }
  const { direct, matrix } = cfg.mapCoord
  if (matrix && !direct) {
    const conv: MapCoordConv = {
      geo2svg: (p: VecVec) => vecTransform(p, matrix),
      svg2geo: (p: VecVec) => vecTransform(p, matrix.inverse()),
    }
    return { ...cfg, mapCoord: { ...cfg.mapCoord, conv } }
  }
  return cfg
}
