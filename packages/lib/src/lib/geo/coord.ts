import type { SvgMapViewerConfig } from '../../types'
import { vecTransform, type VecVec } from '../vec/prefixed'
import type { MapCoordConv } from './data-types'
import type { MapCoord } from './data-types'
import {
  estimateGeoFromSvg,
  estimateMeter,
  estimateSvgFromGeo,
  makeEstimateContext,
} from './estimate'

export function geo2svg({ conv }: Readonly<MapCoord>, pgeo: VecVec): VecVec {
  return conv !== undefined ? conv.geo2svg(pgeo) : pgeo
}

export function svg2geo({ conv }: Readonly<MapCoord>, psvg: VecVec): VecVec {
  return conv !== undefined ? conv.svg2geo(psvg) : psvg
}

export function meter2svg({ conv }: Readonly<MapCoord>, pgeo: VecVec): number {
  return conv !== undefined && conv.meter2svg !== undefined
    ? conv.meter2svg(pgeo)
    : 1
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
      meter2svg: (p: VecVec) => estimateMeter(ctx, p),
    }
    return { ...cfg, mapCoord: { ...cfg.mapCoord, conv } }
  }
  const { direct, matrix, meter2svg } = cfg.mapCoord
  if (matrix && meter2svg && !direct) {
    const conv: MapCoordConv = {
      geo2svg: (p: VecVec) => vecTransform(p, matrix),
      svg2geo: (p: VecVec) => vecTransform(p, matrix.inverse()),
      // eslint-disable-next-line functional/functional-parameters
      meter2svg: () => meter2svg,
    }
    return { ...cfg, mapCoord: { ...cfg.mapCoord, conv } }
  }
  return cfg
}
