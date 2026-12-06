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
} from '../css'
import { useShadowRoot } from '../dom'
import { trunc2 } from '../utils'
import { useLayoutStyleRef } from '../viewer/layout/style-layout'
import { useZoomStyleRef } from '../viewer/layout/style-zoom'
import { useScrollRef } from '../viewer/scroll/style'

export function MiniMap(): ReactNode {
  useShadowRoot('minimap', <MiniMapRoot />, 'ui')

  return <div id="minimap" />
}

const shown = (cfg: Readonly<SvgMapViewerConfig>) =>
  cfg.uiConfig?.showMiniMap ?? true

const area = `m 10,0 h 150 v 100 h 50 V 300 H 60 V 250 H 10 Z`

// XXX
export function box2path({ x, y, width, height }: BoxBox): string {
  return `M${trunc2(x)},${trunc2(y)} h${trunc2(width)} v${trunc2(height)} h-${trunc2(width)} z`
}

function MiniMapRoot(): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  //const layout = useAtom(layoutAtom)

  const cfg = useConfig()

  return !shown(cfg) ? (
    <></>
  ) : (
    <div ref={ref} className="ui-content minimap">
      <div className="minimap-black" />
      <svg
        className="minimap-background"
        viewBox={boxToViewBox2(cfg.origViewBox)}
      >
        <path className="area" d={area} />
      </svg>
      <MiniMapFrame />
      <style>{style}</style>
    </div>
  )
}

function MiniMapFrame(): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useZoomStyleRef(ref, 'minimap-frame')
  useLayoutStyleRef(ref, 'minimap-frame')
  useScrollRef(ref, 'minimap-frame')
  return <div ref={ref} className="minimap-frame" />
}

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
}
.minimap-background {
  width: 50vw;
  height: 50vh;
  height: 50svh;
}
path.background {
  fill: rgba(0, 0, 0, 0.1);
}
path.area {
  stroke: none;
  fill: rgba(255, 255, 255, 0.5);
}
.minimap-black,
.minimap-frame {
  position: absolute;
  bottom: 0;
  left: 25vw;
  width: 50vw;
  height: 50vh;
  height: 50svh;
  ${pointer_events_none}
  transform-origin: center center;
}
.minimap-black {
  background-color: rgba(0, 0, 0, 0.1);
}
.minimap-frame {
  background-color: rgba(255, 0, 0, 0.2);
  transform: translate(calc((var(--scroll-x) - var(--scroll-orig-x)) / var(--zoom-zoom) / 2), calc((var(--scroll-y) - var(--scroll-orig-y)) / var(--zoom-zoom) / 2)) scale(calc(1 / var(--zoom-zoom)));
}
`
