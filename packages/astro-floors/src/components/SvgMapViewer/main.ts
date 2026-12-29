/* eslint-disable functional/no-return-void */
/* eslint-disable functional/no-expression-statements */
import type { SvgMapViewerConfigUser } from 'svgmapviewer'
import { svgmapviewer } from 'svgmapviewer-app-floors'
import { calcScale2, type MapCoord } from 'svgmapviewer/geo'
import { vecZero } from 'svgmapviewer/vec'

export function main(props: Readonly<SvgMapViewerConfigUser>) {
  const cfg: SvgMapViewerConfigUser =
    props.mapCoord?.estimate !== undefined
      ? configEstimate(props)
      : configMatrix(props)
  svgmapviewer(cfg)
}

function configEstimate(
  props: Readonly<SvgMapViewerConfigUser>
): SvgMapViewerConfigUser {
  const mapCoord: MapCoord = {
    ...props.mapCoord,
    estimate: props.mapCoord?.estimate,
  }
  const x: SvgMapViewerConfigUser =
    props.mapCoord === undefined ? {} : { mapCoord }
  const cfg: SvgMapViewerConfigUser = {
    ...props,
    base: import.meta.env.BASE_URL,
    ...x,
  }
  return cfg
}

function configMatrix(
  props: Readonly<SvgMapViewerConfigUser>
): SvgMapViewerConfigUser {
  // XXX
  // XXX
  // XXX move matrix re-calculation into svgmapviewer()
  // XXX
  // XXX
  const { mapCoord: tmp } = calcScale2(
    props.mapCoord?.svgp ?? vecZero,
    props.mapCoord?.svgq ?? vecZero,
    props.mapCoord?.geop ?? vecZero,
    props.mapCoord?.geoq ?? vecZero,
    props.mapCoord?.geolen ?? 1
  )
  const mapCoord: MapCoord = {
    ...tmp,
    matrix: tmp.matrix,
    meter2svg: tmp.meter2svg,
    direct: props.mapCoord?.direct,
  }
  const x: SvgMapViewerConfigUser =
    props.mapCoord === undefined ? {} : { mapCoord }
  const cfg: SvgMapViewerConfigUser = {
    ...props,
    base: import.meta.env.BASE_URL,
    ...x,
  }
  return cfg
}
