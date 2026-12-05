import { assign, createActor, setup } from 'xstate'

import type { ZoomSync } from '../../../types'
import type { VecVec } from '../../vec/prefixed'
import { fastZoomAtom } from '../viewer-mode'

type WheelEvent_Start = { type: 'START'; o: VecVec }
type WheelEvent_Update = { type: 'UPDATE'; dy: number }
type WhelEvent_End = { type: 'END' }
type WheelEvent_ = WheelEvent_Start | WheelEvent_Update | WhelEvent_End

type WheelEmit_ = { type: 'ZOOM.SYNC'; zoomSync: ZoomSync }

interface WheelContext_ {
  o: null | VecVec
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
      o: (_, { o }: WheelEvent_Start) => o,
    }),
    doZoomSync: () => {},
    reset: assign({
      o: null,
    }),
  },
}).createMachine({
  id: 'wheel1',
  initial: 'Idle',
  context: {
    o: null,
  },
  states: {
    Idle: {
      on: {
        START: {
          guard: 'isFastZoom',
          actions: { type: 'start', params: ({ event }) => event },
          target: 'Zooming',
        },
      },
    },
    Zooming: {
      on: {
        UPDATE: {
          actions: 'doZoomSync',
        },
        END: {
          target: 'Idle',
        },
      },
    },
  },
})

const wheelActor = createActor(wheelMachine)

export function wheelActorStart(): void {
  wheelActor.start()
}
