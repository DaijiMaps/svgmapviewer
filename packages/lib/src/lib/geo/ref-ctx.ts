import type { SvgMapViewerConfig } from '../../types'
import type { VecVec } from '../vec/prefixed'
import type { MapCoordConv } from './data-types'
import {
  estimateGeoFromSvg,
  estimateSvgFromGeo,
  makeEstimateContext,
} from './ref'

export function configGeoEstimate(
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
  return cfg
}
