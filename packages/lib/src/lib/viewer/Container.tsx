/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-return-void */
/* eslint-disable functional/no-expression-statements */
import { useRef, type PropsWithChildren, type ReactNode } from 'react'

import {
  position_absolute_left_0_top_0,
  timing_opening,
  width_100vw_height_100svh,
  ZOOM_DURATION_CONTAINER,
} from '../css'
import { notifyStyle } from '../event/event-style'
import { useAppearingStyleRef } from '../style/appearing'
import { useDetailStyleRef } from '../ui/style'
import { sendContextMenu } from './input/input'
import { useZoomStyleRef } from './layout/style-zoom'
import { useZoomSyncStyleRef } from './layout/style-zoom-sync'
import { handleWheelZoom, useWheelHandler } from './mouse/wheel'
import { useScrollContainerRef } from './scroll/style'
import { useTouchMoveZoomingLock } from './touch/event'
import { copyTouchEvent } from './touch/touch'
import {
  touchSendTouchCancel,
  touchSendTouchEnd,
  touchSendTouchMove,
  touchSendTouchStart,
} from './touch/touch-xstate'
import { sendAnimationEnd, sendClick, sendScroll } from './viewer-react'

export function Container(props: Readonly<PropsWithChildren>): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useDetailStyleRef(ref, 'container')
  useTouchMoveZoomingLock(ref)
  useZoomStyleRef(ref, 'container')
  useZoomSyncStyleRef(ref, 'container')
  useAppearingStyleRef(ref, 'container')
  useScrollContainerRef(ref, 'container')
  useWheelHandler(ref, handleWheelZoom)
  return (
    <div
      ref={ref}
      id="viewer"
      className="container"
      onTouchStart={(ev) => touchSendTouchStart(copyTouchEvent(ev))}
      onTouchMove={(ev) => touchSendTouchMove(copyTouchEvent(ev))}
      onTouchEnd={(ev) => touchSendTouchEnd(copyTouchEvent(ev))}
      onTouchCancel={(ev) => touchSendTouchCancel(copyTouchEvent(ev))}
      onClick={sendClick}
      onContextMenu={sendContextMenu}
      onScroll={(ev) => {
        const scrollLeft = ref.current?.scrollLeft
        const scrollTop = ref.current?.scrollTop
        const scrollWidth = ref.current?.scrollWidth
        const scrollHeight = ref.current?.scrollHeight
        const clientWidth = ref.current?.clientWidth
        const clientHeight = ref.current?.clientHeight
        if (
          scrollLeft === undefined ||
          scrollTop === undefined ||
          scrollWidth === undefined ||
          scrollHeight === undefined ||
          clientWidth === undefined ||
          clientHeight === undefined
        )
          return
        sendScroll({
          timeStamp: ev.timeStamp,
          scrollLeft,
          scrollTop,
          scrollWidth,
          scrollHeight,
          clientWidth,
          clientHeight,
        })
      }}
      onAnimationEnd={(ev) => {
        sendAnimationEnd(ev)
        notifyStyle.animationEnd()
      }}
    >
      {props.children}
      <style>{style}</style>
    </div>
  )
}

const style: string = `
.container {
  ${position_absolute_left_0_top_0}
  ${width_100vw_height_100svh}

  scrollbar-behavior: smooth;
  scrollbar-width: none;

  overflow: scroll;
  overscroll-behavior: none;
  touch-action: pan-x pan-y;

  will-change: scroll-position;
  contain: strict;
}
.container.zooming {
  will-change: transform;
  transform-origin: var(--zoom-origin);
  animation: container-zoom ${ZOOM_DURATION_CONTAINER}ms ease;
}
.container.rotating {
  animation: container-rotate ${ZOOM_DURATION_CONTAINER}ms ease;
}
.container.syncing {
  will-change: transform;
  transform-origin: var(--zoom-sync-origin);
  transform: var(--zoom-sync-transform);
}
.container > .content {
  ${position_absolute_left_0_top_0}
  contain: strict;
  transform: var(--layout-content-matrix) translate3d(0, 0, 0);
  transform-origin: 0% 0%;
  pointer-events: none;
  width: var(--layout-scroll-width);
  height: var(--layout-scroll-height);
}
.container.not-shown {
  opacity: 0;
}
.container.shown {
}
.container.not-appearing {
}
.container.appearing {
  will-change: opacity;
  animation: xxx-appearing 2s ${timing_opening};
}
@keyframes container-zoom {
  from {
    transform: translate(var(--zoom-tx-a), var(--zoom-ty-a)) scale(var(--zoom-s-a)) translate3d(0px, 0px, 0px);
  }
  to {
    transform: translate(var(--zoom-tx-b), var(--zoom-ty-b)) scale(var(--zoom-s-b)) translate3d(0px, 0px, 0px);
  }
}
@keyframes container-rotate {
  from {
    transform: rotate(var(--rotate-deg-a)) translate3d(0px, 0px, 0px);
  }
  to {
    transform: rotate(var(--rotate-deg-b)) translate3d(0px, 0px, 0px);
  }
}
@keyframes xxx-appearing {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
`

export function isContainerRendered(): boolean {
  return document.querySelector('.container') !== null
}
