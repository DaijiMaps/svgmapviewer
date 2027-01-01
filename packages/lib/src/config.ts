import { createAtom, type Atom } from '@xstate/store'
//import { useAtom } from '@xstate/store/react'
import { useAtom } from '@xstate/store-react'
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-return-void */
import { createElement, type ReactNode } from 'react'

import type { Info } from './types/info'

import { emptyMapData } from './lib/geo/data-types'
import {
  type SvgMapViewerConfig,
  type SvgMapViewerConfigOps,
  type SvgMapViewerConfigOpsUser,
  type SvgMapViewerConfigUser,
} from './types'

function RenderInfoDefault(
  props: Readonly<{ info: Readonly<Info> }>
): ReactNode {
  return createElement('p', {}, props.info.title)
}

function renderMapDefault(): ReactNode {
  return createElement('div')
}

const configDefault: SvgMapViewerConfig = {
  root: 'root',
  href: 'map.svg',
  width: 0,
  height: 0,
  fontSize: 16,
  title: 'svgmapviewer',
  subtitle:
    'svgmapviewer - An (opinionated) interactive offline SVG map viewer',
  copyright: '@ Daiji Maps',
  zoomFactor: 3,

  // OsmDataConfig
  mapData: emptyMapData,
  mapMap: {
    pointMap: new Map(),
    lineMap: new Map(),
    multilinestringMap: new Map(),
    multipolygonMap: new Map(),
  },
  mapCoord: {
    matrix: new DOMMatrixReadOnly(),
  },
  origViewBox: { x: 0, y: 0, width: 0, height: 0 },

  // OsmRenderConfig
  renderMap: renderMapDefault,
  //isMapRendered: () => true,
  getMapNames: () => [],
  getMapPaths: () => [],
  getMapObjects: () => [],
  getMapSymbols: () => [],
  getMapMarkers: () => [],
  mapSvgStyle: '',

  // OsmSearchConfig
  osmSearchEntries: [],
  getSearchEntries: () => [],
  getSearchInfo: () => null,
  RenderInfo: RenderInfoDefault,
}

export const configOpsDefault: SvgMapViewerConfigOps = {
  isContainerRendered: () => true,
  isUiRendered: () => true,
  isMapRendered: () => true,
}

const configAtom: Atom<SvgMapViewerConfig> = createAtom(configDefault)
const configOpsAtom: Atom<SvgMapViewerConfigOps> = createAtom(configOpsDefault)

export const getConfig = (): SvgMapViewerConfig => configAtom.get()
export const getConfigOps = (): SvgMapViewerConfigOps => configOpsAtom.get()

export function useConfig<S = SvgMapViewerConfig>(
  selector?: (cfg: Readonly<SvgMapViewerConfig>) => S
): S {
  return useAtom(configAtom, selector)
}
export function useConfigOps<S = SvgMapViewerConfigOps>(
  selector?: (cfg: Readonly<SvgMapViewerConfigOps>) => S
): S {
  return useAtom(configOpsAtom, selector)
}

type SetConfigCb = (prev: Readonly<SvgMapViewerConfig>) => SvgMapViewerConfig
type SetConfigOpsCb = (
  prev: Readonly<SvgMapViewerConfigOps>
) => SvgMapViewerConfigOps

export const setConfig = (
  args: Readonly<SvgMapViewerConfigUser> | SetConfigCb
): void =>
  configAtom.set(
    typeof args === 'function' ? args : (prev) => ({ ...prev, ...args })
  )
export const setConfigOps = (
  args: Readonly<SvgMapViewerConfigOpsUser> | SetConfigOpsCb
): void =>
  configOpsAtom.set(
    typeof args === 'function' ? args : (prev) => ({ ...prev, ...args })
  )
