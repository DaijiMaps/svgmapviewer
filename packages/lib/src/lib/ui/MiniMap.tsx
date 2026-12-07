/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/functional-parameters */
import { useRef, type ReactNode } from 'react'

import { useConfig } from '../../config'
import type { SvgMapViewerConfig } from '../../types'
import { boxToViewBox2, type BoxBox } from '../box/prefixed'
import {
  pointer_events_none,
  position_absolute_left_0_top_0,
  width_100vw_height_100svh,
  Z_INDEX_GUIDES,
  ZOOM_DURATION_CONTAINER,
} from '../css'
import { useShadowRoot } from '../dom'
import { trunc2 } from '../utils'
import { MINIMAP_SCALE } from '../viewer/layout/minimap'
import {
  useMiniMapFrameStyleRef,
  useMiniMapStyleRef,
} from '../viewer/layout/style-minimap'

export function MiniMap(): ReactNode {
  useShadowRoot('minimap', <MiniMapRoot />, 'ui')

  return <div id="minimap" />
}

const shown = (cfg: Readonly<SvgMapViewerConfig>) =>
  cfg.uiConfig?.showMiniMap ?? true

// XXX
export function box2path({ x, y, width, height }: BoxBox): string {
  return `M${trunc2(x)},${trunc2(y)} h${trunc2(width)} v${trunc2(height)} h-${trunc2(width)} z`
}

function MiniMapRoot(): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useMiniMapStyleRef(ref, 'minimap')

  const cfg = useConfig()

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
        <MiniMapFrame />
      </div>
      <style>{style}</style>
    </div>
  )
}

function MiniMapFrame(): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useMiniMapFrameStyleRef(ref, 'minimap-frame')
  return <div ref={ref} className="minimap-frame" />
}

const SIZE_W = `${MINIMAP_SCALE * 100}vw`
const SIZE_VH = `${MINIMAP_SCALE * 100}vh`
const SIZE_SVH = `${MINIMAP_SCALE * 100}svh`

const style = `
.minimap {
  ${position_absolute_left_0_top_0}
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
  width: ${SIZE_W};
  height: ${SIZE_VH};
  height: ${SIZE_SVH};
  overflow: hidden;
  ${pointer_events_none}
}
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
  background-color: rgba(0, 0, 0, 0.1);
}
path.background {
  fill: rgba(0, 0, 0, 0.1);
}
path.area {
  stroke: none;
  fill: rgba(255, 255, 255, 0.5);
}
.minimap-frame {
  box-sizing: border-box;
  background-color: rgba(255, 0, 0, 0.35);
  border: 2px solid rgba(255, 0, 0, 0.85);
  transform-origin: 0 0;
  transform: var(--minimap-matrix);
}
.minimap-frame.zooming {
  will-change: transform;
  animation: minimap-zoom ${ZOOM_DURATION_CONTAINER}ms ease forwards;
}
@keyframes minimap-zoom {
  from {
    transform: var(--minimap-p);
  }
  to {
    transform: var(--minimap-q);
  }
}
`
