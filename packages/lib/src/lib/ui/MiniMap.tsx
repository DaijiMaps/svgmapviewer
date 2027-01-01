import { useAtom } from '@xstate/store-react'
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/functional-parameters */
import { useId, useRef, type ReactNode } from 'react'

import type { SvgMapViewerConfig } from '../../types'
import type { OsmRenderMapProps } from '../../types/osm-map'

import { useConfig } from '../../config'
import { boxToViewBox2, type BoxBox } from '../box/prefixed'
import {
  pointer_events_none,
  width_100vw_height_100svh,
  Z_INDEX_GUIDES,
  ZOOM_DURATION_CONTAINER,
} from '../css'
import { useShadowRoot } from '../dom'
import { layoutAtom, type LayoutCoord } from '../viewer/layout/layout'
import {
  miniMapFrameStrokeWidthAtom,
  miniMapScaleAtom,
} from '../viewer/layout/minimap'
import {
  useMiniMapFramePathStyleRef,
  useMiniMapFrameStyleRef,
  useMiniMapStyleRef,
} from '../viewer/layout/style-minimap'

export function MiniMap(): ReactNode {
  useShadowRoot('minimap', <MiniMapRoot />, 'footer')
  return <div id="minimap" />
}

const shown = (cfg: Readonly<SvgMapViewerConfig>) =>
  cfg.uiConfig?.showMiniMap ?? true

function MiniMapRoot(): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useMiniMapStyleRef(ref, 'minimap')

  const cfg = useConfig()
  const layout = useAtom(layoutAtom)
  const scale = useAtom(miniMapScaleAtom)
  const strokeWidth = useAtom(miniMapFrameStrokeWidthAtom)

  const props: Readonly<OsmRenderMapProps> = {
    data: cfg,
    render: cfg,
    carto: cfg.cartoConfig,
    floors: cfg.floorsConfig,
    suffix: `-minimap`,
    fixed: true,
    simple: true,
  }

  return !shown(cfg) ? (
    <></>
  ) : (
    <div ref={ref} className="ui-content minimap closed">
      <div className="minimap-box">
        <div className="minimap-black" />
        <svg
          className="minimap-background"
          viewBox={boxToViewBox2(cfg.origViewBox)}
        >
          <path className="area" d={cfg?.uiConfig?.miniMap?.areaPath} />
        </svg>
        <div className="minimap-background minimap-map">
          {cfg.renderMap(props)}
        </div>
        <MiniMapScroll layout={layout} strokeWidth={strokeWidth} />
        <MiniMapContainer layout={layout} strokeWidth={strokeWidth} />
      </div>
      <style>{`.minimap-box { --minimap-scale: ${scale}; `}</style>
      <style>{style}</style>
    </div>
  )
}

// Scrollable area (900vw x 900vh)
// This area is NOT scrolled!
function MiniMapScroll({
  layout: { container, scroll },
  strokeWidth,
}: Readonly<{
  layout: LayoutCoord
  strokeWidth: number
}>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  useMiniMapFrameStyleRef(ref, 'minimap-scroll')
  useMiniMapFramePathStyleRef(pathRef, 'minimap-scroll-path')
  const clipId = useId()

  return (
    <div ref={ref} className="minimap-scroll">
      <svg viewBox={boxToViewBox2(scroll)}>
        <defs>
          <clipPath id={clipId}>
            <path d={rectPath(scroll)} />
          </clipPath>
        </defs>
        <path
          ref={pathRef}
          d={rectPath(scroll)}
          clipPath={`url(#${clipId})`}
          fill="none"
          style={{
            strokeWidth: `calc(var(--minimap-scroll-path-stroke-width) / var(--minimap-container-s))`,
          }}
        />
        <style>{`
svg {
  --scroll-width: ${scroll.width}px;
  --scroll-height: ${scroll.height}px;
}
path {
  --container-width: ${container.width}px;
  --container-height: ${container.height}px;
  --minimap-scroll-path-stroke-width: ${(strokeWidth * 2) / 2}px;
`}</style>
      </svg>
    </div>
  )
}

// Container (100vw x 100vh)
// Scrolled in the scrollable area
function MiniMapContainer({
  layout: { container },
  strokeWidth,
}: Readonly<{ layout: LayoutCoord; strokeWidth: number }>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  useMiniMapFrameStyleRef(ref, 'minimap-container')
  useMiniMapFramePathStyleRef(pathRef, 'minimap-container-path')
  const clipId = useId()

  return (
    <div ref={ref} className="minimap-container">
      <svg width="100%" height="100%" viewBox={boxToViewBox2(container)}>
        <defs>
          <clipPath id={clipId}>
            <path d={rectPath(container)} />
          </clipPath>
        </defs>
        <path
          ref={pathRef}
          d={rectPath(container)}
          clipPath={`url(#${clipId})`}
          fill="none"
          style={{
            strokeWidth: `calc(var(--minimap-container-path-stroke-width) / var(--minimap-container-s))`,
          }}
        />
        <style>{`path { --minimap-container-path-stroke-width: ${strokeWidth * 2}px`}</style>
      </svg>
    </div>
  )
}

const style = `
.minimap {
  position: fixed;
  left: 0;
  bottom: 0;
  ${width_100vw_height_100svh}
  ${pointer_events_none}
  transform: translate(0%, 0%);
  z-index: ${Z_INDEX_GUIDES};
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  opacity: 0;
  visibility: hidden;
  transition: opacity 200ms ease, visibility 200ms ease;
}
.minimap.opened {
  opacity: 1;
  visibility: visible;
}
.minimap.closed {
  opacity: 0;
  visibility: hidden;
}
.minimap-box {
  position: relative;
  width: calc(var(--minimap-scale) * 100vw);
  height: calc(var(--minimap-scale) * 100vh);
  height: calc(var(--minimap-scale) * 100svh);
  overflow: hidden;
  ${pointer_events_none}
}
.content,
.minimap-black,
.minimap-background,
.minimap-scroll,
.minimap-container {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  ${pointer_events_none}
}
.minimap-black {
  background-color: rgba(0, 0, 0, 0.25);
}
.minimap-background {
  opacity: 0.5;
}
.minimap-map {
  transform: translate3d(0, 0, 0);
}
path.background {
  fill: rgba(0, 0, 0, 0.1);
}
path.area {
  stroke: none;
  fill: rgba(255, 255, 255, 0.75);
}
.minimap.touching > .minimap-box > .minimap-scroll {
  display: none;
}
.minimap-scroll,
.minimap-container {
  box-sizing: border-box;
  will-change: transform;
  transform-origin: 0 0;
}
.minimap-scroll {
  transform: var(--minimap-scroll-matrix) translate3d(0, 0, 0);
}
.minimap-container {
  transform: var(--minimap-container-matrix) translate3d(0, 0, 0);
}
.minimap-scroll.zooming,
.minimap-container.zooming {
  will-change: transform;
  animation: minimap-container-zoom ${ZOOM_DURATION_CONTAINER}ms ease forwards;
}
.minimap-scroll > svg {
  width: calc(var(--scroll-width) * var(--minimap-scale));
  height: calc(var(--scroll-height) * var(--minimap-scale));
  transform: translate(-0%, -0%);
}
.minimap-scroll > svg > path {
  stroke: rgba(255, 0, 255, 0.9);
  fill: none;
}
.minimap-container > svg > path {
  stroke: rgba(255, 0, 0, 0.9);
  fill: none;
}
.minimap-scroll.zooming > svg > path {
  display: none;
}
.minimap-container.zooming > svg > path {
  will-change: stroke-width;
  animation: minimap-container-path-zoom ${ZOOM_DURATION_CONTAINER}ms ease forwards;
}
@keyframes minimap-container-zoom {
  from {
    transform: var(--minimap-container-matrix-p);
  }
  to {
    transform: var(--minimap-container-matrix-q);
  }
}
@keyframes minimap-container-path-zoom {
  from {
    stroke-width: calc(var(--minimap-container-path-stroke-width) / var(--minimap-container-s-p));
  }
  to {
    stroke-width: calc(var(--minimap-container-path-stroke-width) / var(--minimap-container-s-q));
  }
}
`

const rectPath = ({ x, y, width, height }: BoxBox) =>
  `M${x},${y} h${width} v${height} h${-width} z`
