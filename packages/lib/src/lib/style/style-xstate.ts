import { useSelector } from '@xstate/react'
import { assign, createActor, raise, setup } from 'xstate'

import type { UiEvScroll } from '../../types/ui-event'
import type { ZoomInfo, ZoomSync } from '../../types/zoom'
import type { StyleContext, StyleEvent, ZoomEvent } from './style-types'

import { getConfig } from '../../config'
import { type ResizeInfo } from '../../types/resize'
import { findRadius } from '../distance'
import { scrollCbs } from '../event/event-scroll'
import { styleCbs } from '../event/event-style'
import { updateMapStyleRefs } from '../map/style'
import {
  updateCoordRefs,
  updateDistanceRefs,
  updateMeasureRefs,
} from '../ui/Measure'
import { vecTransform, vecZero } from '../vec/prefixed'
import { fromSvgToScroll } from '../viewer/layout/coord'
import { emptyLayout, layoutAtom } from '../viewer/layout/layout'
import { updateSvgScaleStyleRefs } from '../viewer/layout/style-layout'
import { updateLayoutStyleRefs } from '../viewer/layout/style-layout'
import {
  updateMiniMapLayout,
  updateMiniMapZoomEnd,
  updateMiniMapZoomStart,
  updateMiniMapZoomSync,
} from '../viewer/layout/style-minimap'
import { updateZoomStyleRefs } from '../viewer/layout/style-zoom'
import { updateZoomSyncStyleRefs } from '../viewer/layout/style-zoom-sync'
import { getCurrentScroll } from '../viewer/scroll/scroll'
import { updateAppearingStyleRefs } from './appearing'

const styleMachine = setup({
  types: {
    events: {} as StyleEvent,
    context: {} as StyleContext,
  },
  actions: {
    updateZoom: assign({
      zoom: (_, ev: ZoomEvent) => ev.zoom,
    }),
    updateRotate: assign({}),
    updateSvgMatrix: assign({
      svgMatrix: ({ context: { layout } }) => fromSvgToScroll(layout),
    }),
    updateGeoMatrix: assign({
      geoMatrix: ({ context }) =>
        context.svgMatrix.multiply(getConfig().mapCoord.matrix).inverse(),
    }),
    updateDistanceRadius: assign({
      distanceRadius: ({ context: { layout } }) => findRadius(layout),
    }),
    updateScroll: assign({
      geoPoint: ({ context }, s: UiEvScroll) => {
        const m = context.geoMatrix
        const p = {
          x: s.scrollLeft + s.clientWidth / 2,
          y: s.scrollTop + s.clientHeight / 2,
        }
        return vecTransform(p, m)
      },
      geoRange: ({ context }, scr: UiEvScroll) => {
        const m = context.geoMatrix
        const s = { x: scr.scrollLeft, y: scr.scrollTop }
        const e = {
          x: scr.scrollLeft + scr.clientWidth,
          y: scr.scrollTop + scr.clientHeight,
        }
        const start = vecTransform(s, m)
        const end = vecTransform(e, m)
        return {
          start,
          end,
        }
      },
    }),
    updateCoord: ({ context: { geoPoint } }) => updateCoordRefs(geoPoint),
    updateDistance: ({ context: { distanceRadius } }) =>
      updateDistanceRefs(distanceRadius),
    updateMeasure: ({ context: { layout, distanceRadius } }) =>
      updateMeasureRefs(
        layout.container.width,
        layout.container.height,
        distanceRadius.client
      ),
  },
}).createMachine({
  id: 'style1',
  context: {
    rendered: true,
    appearing: false,
    shown: false,
    layout: emptyLayout,
    zoom: 1,
    svgMatrix: new DOMMatrixReadOnly(),
    geoMatrix: new DOMMatrixReadOnly(),
    geoPoint: vecZero,
    distanceRadius: {
      svg: 0,
      client: 0,
    },
    geoRange: {
      start: vecZero,
      end: vecZero,
    },
  },
  on: {
    'STYLE.LAYOUT': {
      actions: [
        assign({
          rendered: ({ event }) => event.rendered,
          layout: ({ event }) => event.layout,
        }),
        ({ event }) => layoutAtom.set(event.layout),
        'updateSvgMatrix',
        'updateGeoMatrix',
        'updateDistanceRadius',
        'updateDistance',
        'updateMeasure',
        raise(({ event: { rendered } }) => ({ type: 'LAYOUT.DONE', rendered })),
        ({ context }) => updateLayoutStyleRefs(context.layout),
        ({ context }) => updateSvgScaleStyleRefs(context.layout),
        ({ context }) => updateMapStyleRefs(context.layout, context.zoom),
        ({ context }) => updateMiniMapLayout(context.layout),
      ],
    },
    'STYLE.ZOOM': {
      actions: [
        {
          type: 'updateZoom',
          params: ({ event }) => event,
        },
        ({ context: { zoom } }) => updateZoomStyleRefs(null, zoom),
      ],
    },
    'STYLE.SCROLL': {
      actions: [
        {
          type: 'updateScroll',
          params: ({ event }) => event.currentScroll,
        },
        'updateCoord',
      ],
    },
  },
  initial: 'WaitingForLayout',
  entry: ({ context }) =>
    updateAppearingStyleRefs(context.shown, context.appearing),
  states: {
    WaitingForLayout: {
      on: {
        'LAYOUT.DONE': {
          guard: ({ event }) => event.rendered,
          actions: [
            assign({ appearing: true }),
            ({ context }) =>
              updateAppearingStyleRefs(context.shown, context.appearing),
          ],
          target: 'Appearing',
        },
      },
    },
    Appearing: {
      on: {
        'STYLE.ANIMATION.END': {
          actions: [
            assign({ appearing: false, shown: true }),
            ({ context: { zoom } }) => updateZoomStyleRefs(null, zoom),
            ({ context }) =>
              updateAppearingStyleRefs(context.shown, context.appearing),
            // after initial rendering
            'updateDistance',
            'updateMeasure',
          ],
          target: 'Idle',
        },
      },
    },
    Idle: {
      on: {
        'STYLE.ANIMATION': {
          actions: [
            ({ context: { zoom }, event: { animation } }) =>
              updateZoomStyleRefs(animation, zoom),
            ({ event: { layout, animation } }) =>
              updateMiniMapZoomStart(layout, animation),
          ],
          target: 'Animating',
        },
        'LAYOUT.DONE': {
          guard: ({ event }) => !event.rendered,
          actions: assign({ shown: false }),
          target: 'WaitingForLayout',
        },
      },
    },
    Animating: {
      on: {
        'STYLE.ANIMATION.END': {
          actions: [
            ({ context: { zoom } }) => updateZoomStyleRefs(null, zoom),
            () => updateMiniMapZoomEnd(),
          ],
          target: 'Idle',
        },
      },
    },
  },
})

const styleActor = createActor(styleMachine, {
  systemId: 'system-viewer1',
  //inspect: (iev) => console.log('style', iev),
})

export function styleActorStart(): void {
  styleActor.start()
}

export function styleSend(ev: StyleEvent): void {
  styleActor.send(ev)
}

export function useStyleContext<T>(f: (s: StyleContext) => T): T {
  return useSelector(styleActor, (s) => f(s.context))
}

// handlers

function handleExpire(): void {
  const currentScroll = getCurrentScroll()
  if (currentScroll !== null) styleSend({ type: 'STYLE.SCROLL', currentScroll })
}

export function styleCbsStart(): void {
  styleCbs.layout.add(function ({ layout, force }: Readonly<ResizeInfo>) {
    styleSend({ type: 'STYLE.LAYOUT', layout, rendered: force })
    // XXX update name range after scroll is updated
    requestAnimationFrame(() => handleExpire())
  })
  styleCbs.zoom.add(function (zoom: Readonly<ZoomInfo>) {
    styleSend({ type: 'STYLE.ZOOM', zoom: zoom.zoom })
    styleSend({
      type: 'STYLE.ANIMATION',
      animation: zoom.q,
      layout: zoom.layout,
    })
  })
  styleCbs.zoomSync.add(function (zoomSync: Readonly<null | ZoomSync>) {
    if (zoomSync === null) {
      updateZoomSyncStyleRefs(null, null)
    } else {
      updateZoomSyncStyleRefs(zoomSync.p, zoomSync.s)
    }
    updateMiniMapZoomSync(zoomSync)
  })
  styleCbs.animationEnd.add(function () {
    styleSend({ type: 'STYLE.ANIMATION.END' })
  })
  scrollCbs.eventExpire.add(handleExpire)
}

export function useStyleValue(): string {
  return useSelector(styleActor, (s) => JSON.stringify(s.value))
}
