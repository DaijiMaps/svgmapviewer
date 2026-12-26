import type { ReactNode } from 'react'

import type { OsmLineFeature, OsmMultiPolygonFeature } from '../geo/osm-types'
import type { Line, MultiPolygon } from '../geo/path-types'
import type { VecConv } from '../vec/prefixed'
import type { MapPathOps } from './types'

export interface LinePath {
  readonly type: 'line'
  readonly name?: string
  readonly id?: string
  readonly tags: readonly string[]
  readonly width?: number
  readonly widthScale?: number
  readonly vs: Line
}

export interface MultiPolygonPath {
  readonly type: 'multipolygon'
  readonly name?: string
  readonly id?: string
  readonly tags: readonly string[]
  readonly width?: number
  readonly widthScale?: number
  readonly vs: MultiPolygon
}

export type LinePaths = readonly LinePath[]
export type MultiPolygonPaths = readonly MultiPolygonPath[]

////

export type GetFeature<L extends MapPathOps> = L['type'] extends 'line'
  ? OsmLineFeature
  : OsmMultiPolygonFeature

export type GetOp<L extends MapPathOps> = L['type'] extends 'line'
  ? LinePath
  : MultiPolygonPath

export type GetOps<L extends MapPathOps> = readonly GetOp<L>[]

type GetCoordinate<L extends MapPathOps> =
  readonly GetFeature<L>['geometry']['coordinates'][0][]

type RenderPaths<L extends MapPathOps> = (
  xxx: PathOps<L>,
  layer: Readonly<L>,
  m: VecConv,
  features: readonly GetFeature<L>[]
) => ReactNode

type LayerToPaths<L extends MapPathOps> = (
  xxx: PathOps<L>,
  layer: L,
  features: readonly GetFeature<L>[]
) => GetOps<L>

type RenderPath<L extends MapPathOps> = (
  xxx: PathOps<L>,
  layer: L,
  m: VecConv,
  ops: Readonly<GetOp<L>>
) => ReactNode

type ToPathD<L extends MapPathOps> = (
  m: VecConv
) => (vs: GetCoordinate<L>) => string

export interface PathOps<L extends MapPathOps> {
  readonly renderPaths: RenderPaths<L>
  readonly layerToPaths: LayerToPaths<L>
  readonly renderPath: RenderPath<L>
  readonly toPathD: ToPathD<L>
}
