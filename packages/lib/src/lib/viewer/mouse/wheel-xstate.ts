import { assign, createActor, emit, setup } from 'xstate'

import type { ZoomSync } from '../../../types'
import { notifyTouch, touchCbs } from '../../event/event-touch'
import type { Wheel } from '../../event/event-touch-types'
import type { VecVec } from '../../vec/prefixed'
import { fastZoomAtom } from '../viewer-mode'

type WheelEvent_Start = { type: 'START' }
type WheelEvent_Update = { type: 'UPDATE'; p: VecVec; dy: number }
type WhelEvent_End = { type: 'END' }
type WheelEvent_ = WheelEvent_Start | WheelEvent_Update | WhelEvent_End

type WheelEmit_Start = { type: 'START' }
type WheelEmit_End = { type: 'END'; zoomSync: null | ZoomSync }
type WheelEmit_ZoomSync = { type: 'ZOOM.SYNC'; zoomSync: null | ZoomSync }
type WheelEmit_ = WheelEmit_Start | WheelEmit_End | WheelEmit_ZoomSync

interface WheelContext_ {
  s: null | number
  o: null | VecVec
}

const K = 0.001 // XXX

function calcScale(
  s: null | number,
  o: null | VecVec,
  dy: number
): null | number {
  if (s === null || o === null) return null
  return s * Math.exp(-K * dy)
}

const wheelMachine = setup({
  types: {
    events: {} as WheelEvent_,
    emitted: {} as WheelEmit_,
    context: {} as WheelContext_,
  },
  guards: {
    isFastZoom: () => fastZoomAtom.get(),
  },
  actions: {
    start: assign({
      s: 1,
      o: () => null,
    }),
    update: assign({
      o: ({ context: { o } }, { p }: WheelEvent_Update) => (o === null ? p : o),
    }),
    end: assign({
      s: null,
      o: null,
    }),
    calcScale: assign({
      s: ({ context: { s, o } }, { dy }: WheelEvent_Update) =>
        calcScale(s, o, dy),
    }),
    doZoomSync: emit(({ context: { o: p, s } }) => ({
      type: 'ZOOM.SYNC',
      zoomSync: p === null || s === null ? null : { p, s },
    })),
    doZoomSyncEnd: emit({
      type: 'ZOOM.SYNC',
      zoomSync: null,
    }),
    doStart: emit({ type: 'START' }),
    doEnd: emit(({ context: { o: p, s } }) => ({
      type: 'END',
      zoomSync: p === null || s === null ? null : { p, s },
    })),
    reset: assign({
      o: null,
    }),
  },
}).createMachine({
  id: 'wheel2',
  initial: 'Idle',
  context: {
    s: null,
    o: null,
  },
  states: {
    Idle: {
      on: {
        START: {
          guard: 'isFastZoom',
          actions: [
            { type: 'start', params: ({ event }) => event },
            { type: 'doStart' },
          ],
          target: 'Zooming',
        },
      },
    },
    Zooming: {
      on: {
        UPDATE: {
          actions: [
            { type: 'update', params: ({ event }) => event },
            { type: 'calcScale', params: ({ event }) => event },
            { type: 'doZoomSync' },
          ],
        },
        END: {
          actions: ['doZoomSyncEnd', 'doEnd', 'end'],
          target: 'Idle',
        },
      },
    },
  },
})

const wheelActor = createActor(wheelMachine)

wheelActor.on('START', () => notifyTouch.multiStart())
wheelActor.on('END', ({ zoomSync }) => notifyTouch.multiEnd(zoomSync))
wheelActor.on('ZOOM.SYNC', ({ zoomSync }) => notifyTouch.zoomSync(zoomSync))

export function wheelActorStart(): void {
  wheelActor.start()
}

export function wheelCbsStart(): void {
  touchCbs.ctrl.add((on: boolean) =>
    wheelActor.send({ type: on ? 'START' : 'END' })
  )
  touchCbs.wheel.add(({ p, dy }: Readonly<Wheel>) =>
    wheelActor.send({ type: 'UPDATE', p, dy })
  )
}
