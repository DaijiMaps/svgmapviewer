import { createAtom, type Atom } from '@xstate/store'

import type { SvgMapViewerConfig } from '../../types'
import type { MapCoordConv } from './data-types'
import type { MapCoord } from './data-types'

import { vecTransform, type VecVec } from '../vec/prefixed'
import {
  estimateGeoFromSvg,
  estimateMeter,
  estimateSvgFromGeo,
  makeEstimateContext,
} from './estimate'

const convAtom: Atom<null | MapCoordConv> = createAtom(null)

export function geo2svg(_: Readonly<MapCoord>, pgeo: VecVec): VecVec {
  return convAtom.get()?.geo2svg(pgeo) ?? pgeo
}

export function svg2geo(_: Readonly<MapCoord>, psvg: VecVec): VecVec {
  return convAtom.get()?.svg2geo(psvg) ?? psvg
}

export function meter2svg(_: Readonly<MapCoord>, pgeo: VecVec): number {
  return convAtom.get()?.meter2svg?.(pgeo) ?? 1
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
    // eslint-disable-next-line functional/no-expression-statements
    convAtom.set(conv)
    return cfg
  }
  const { direct, matrix, meter2svg } = cfg.mapCoord
  if (matrix && meter2svg && !direct) {
    const conv: MapCoordConv = {
      geo2svg: (p: VecVec) => vecTransform(p, matrix),
      svg2geo: (p: VecVec) => vecTransform(p, matrix.inverse()),
      // eslint-disable-next-line functional/functional-parameters
      meter2svg: () => meter2svg,
    }
    // eslint-disable-next-line functional/no-expression-statements
    convAtom.set(conv)
    return cfg
  }
  return cfg
}
