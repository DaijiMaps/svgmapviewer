import { useAtom } from '@xstate/store-react'
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/functional-parameters */
import { useId, useRef, type ReactNode } from 'react'

import { useConfig } from '../../config'
import type { OsmRenderMapProps, SvgMapViewerConfig } from '../../types'
import { boxToViewBox2, type BoxBox } from '../box/prefixed'
import {
  pointer_events_none,
  width_100vw_height_100svh,
  Z_INDEX_GUIDES,
  ZOOM_DURATION_CONTAINER,
} from '../css'
import { useShadowRoot } from '../dom'
import { layoutAtom } from '../viewer/layout/layout'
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
  const miniMapScale = useAtom(miniMapScaleAtom)
  const strokeWidth = useAtom(miniMapFrameStrokeWidthAtom)

  const props: Readonly<OsmRenderMapProps> = {
    data: cfg,
    render: cfg,
    carto: cfg.cartoConfig,
    floors: cfg.floorsConfig,
    suffix: `-minimap`,
    fixed: true,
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
        <div className="minimap-background">{cfg.renderMap(props)}</div>
        <MiniMapFrame container={layout.container} strokeWidth={strokeWidth} />
      </div>
      <style>{`.minimap-box { --minimap-scale: ${miniMapScale}; `}</style>
      <style>{style}</style>
    </div>
  )
}

const rectPath = ({ x, y, width, height }: BoxBox) =>
  `M${x},${y} h${width} v${height} h${-width} z`

function MiniMapFrame({
  container,
  strokeWidth,
}: Readonly<{ container: BoxBox; strokeWidth: number }>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  useMiniMapFrameStyleRef(ref, 'minimap-frame')
  useMiniMapFramePathStyleRef(pathRef, 'minimap-frame-path')
  const clipId = useId()

  return (
    <div ref={ref} className="minimap-frame">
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
            strokeWidth: `calc(var(--minimap-frame-path-stroke-width) / var(--minimap-s))`,
            stroke: 'red',
          }}
        />
        <style>{`path { --minimap-frame-path-stroke-width: ${strokeWidth * 2}px`}</style>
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
.minimap-frame {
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
path.background {
  fill: rgba(0, 0, 0, 0.1);
}
path.area {
  stroke: none;
  fill: rgba(255, 255, 255, 0.75);
}
.minimap-frame {
  box-sizing: border-box;
  transform-origin: 0 0;
  transform: var(--minimap-matrix) translate3d(0, 0, 0);
  will-change: transform;
}
.minimap-frame.zooming {
  will-change: transform;
  animation: minimap-frame-zoom ${ZOOM_DURATION_CONTAINER}ms ease forwards;
}
.minimap-frame > svg > path {
  stroke: rgba(255, 0, 0, 0.9);
  fill: none;
}
.minimap-frame.zooming > svg > path {
  will-change: stroke-width;
  animation: minimap-frame-path-zoom ${ZOOM_DURATION_CONTAINER}ms ease forwards;
}
@keyframes minimap-frame-zoom {
  from {
    transform: var(--minimap-p);
  }
  to {
    transform: var(--minimap-q);
  }
}
@keyframes minimap-frame-path-zoom {
  from {
    stroke-width: calc(var(--minimap-frame-path-stroke-width) / var(--minimap-s-p));
  }
  to {
    stroke-width: calc(var(--minimap-frame-path-stroke-width) / var(--minimap-s-q));
  }
}
`
