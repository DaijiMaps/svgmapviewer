import { useSelector } from '@xstate/react'
import {
  assign,
  createActor,
  emit,
  fromPromise,
  setup,
  type DoneActorEvent,
  type ErrorActorEvent,
} from 'xstate'

import type { GeoLoc, GeoLocError } from '../geo/data-types'

import { getConfig } from '../../config'
import { actionCbs } from '../event/event-action'
import { geolocationPosition2GeoLoc } from '../geo/position'
import { getGeolocationPosition, startWatching, stopWatching } from './api'

const TIMEOUT = 5000
const ACCURACY_TIMEOUT = 30000

export type PositionContext = {
  watchID: null | number
  position: null | GeoLoc
  error: null | GeoLocError
}

export type PositionEvent =
  | { type: 'GET' }
  | { type: 'WATCH' }
  | { type: 'WATCH.SUCCESS'; geoloc: GeoLoc }
  | { type: 'WATCH.ERROR'; geolocerror: GeoLocError }
  | { type: 'STOP' }
  | { type: 'SET'; geoloc: GeoLoc }
export type PositionEmitted = {
  type: 'POSITION'
  geoloc: GeoLoc
}

const positionMachine = setup({
  types: {
    events: {} as PositionEvent,
    emitted: {} as PositionEmitted,
  },
  actors: {
    api: fromPromise(() => getGeolocationPosition(TIMEOUT)),
    start: fromPromise(() =>
      startWatching(sendSuccess, sendError, ACCURACY_TIMEOUT)
    ),
    stop: fromPromise<void, number>(({ input }) => stopWatching(input)),
  },
  guards: {
    isAccurate: ({ context }) => (context.position?.accuracy ?? 100) < 5,
  },
  delays: {
    TIMEOUT: TIMEOUT,
    ACCURACY_TIMEOUT: ACCURACY_TIMEOUT,
  },
}).createMachine({
  id: 'position',
  context: {
    watchID: null,
    position: null,
    error: null,
  },
  initial: 'Idle',
  states: {
    Idle: {
      on: {
        GET: {
          target: 'Getting',
        },
        WATCH: {
          target: 'Starting',
        },
        SET: {
          actions: assign({
            position: ({ event }) => event.geoloc,
          }),
        },
      },
    },
    Starting: {
      invoke: {
        src: 'start',
        onDone: {
          actions: [
            assign({
              watchID: ({ event }: { event: DoneActorEvent<number> }) =>
                event.output,
            }),
          ],
          target: 'Watching',
        },
      },
    },
    Watching: {
      after: {
        ACCURACY_TIMEOUT: {
          target: 'Stopping',
        },
      },
      on: {
        'WATCH.SUCCESS': {
          actions: assign({
            position: ({ event }) => event.geoloc,
          }),
          target: 'CheckingAccuracy',
        },
        'WATCH.ERROR': {
          actions: assign({
            error: ({ event }) => event.geolocerror,
          }),
          target: 'Stopping',
        },
        STOP: {
          target: 'Stopping',
        },
      },
    },
    CheckingAccuracy: {
      always: [
        {
          guard: 'isAccurate',
          target: 'Stopping',
        },
        {
          target: 'Watching',
        },
      ],
    },
    Stopping: {
      invoke: {
        src: 'stop',
        input: ({ context }) => context.watchID,
        onDone: {
          actions: assign({ watchID: null }),
          target: 'Idle',
        },
      },
    },
    Getting: {
      invoke: {
        src: 'api',
        onDone: {
          actions: [
            assign({
              position: ({ event }: { event: DoneActorEvent<GeoLoc> }) =>
                event.output,
            }),
            emit(({ event }) => ({
              type: 'POSITION',
              geoloc: event.output,
            })),
          ],
          target: 'Idle',
        },
        onError: {
          actions: assign({
            // XXX
            // XXX
            // XXX
            error: ({ event }: { event: ErrorActorEvent }) =>
              JSON.stringify(event),
            // XXX
            // XXX
            // XXX
          }),
          target: 'Retrying',
        },
      },
    },
    Retrying: {
      after: {
        TIMEOUT: {
          target: 'Getting',
        },
      },
    },
  },
})

const positionActor = createActor(positionMachine, {
  //inspect: (ev) => console.log(ev),
})

export function positionActorStart(): void {
  positionActor.start()
}

export function positionSend(ev: PositionEvent): void {
  positionActor.send(ev)
}

function sendSuccess(position: GeolocationPosition) {
  const cfg = getConfig()
  const debug = cfg.mapCoord.debug
  const geoloc =
    debug && debug.geoloc
      ? { ...debug.geoloc, timestamp: Date.now() }
      : geolocationPosition2GeoLoc(position)
  positionSend({ type: 'WATCH.SUCCESS', geoloc })
}

function sendError(error: GeolocationPositionError) {
  const geolocerror: GeoLocError = {
    message: error.message,
  }
  positionSend({ type: 'WATCH.ERROR', geolocerror })
}

function makePosition(
  latitude: number,
  longitude: number,
  accuracy?: number
): GeolocationPosition {
  return {
    coords: {
      latitude,
      longitude,
      accuracy: accuracy ?? 0,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
      toJSON: () => {},
    },
    timestamp: Date.now(),
    toJSON: () => {},
  }
}

export function setPosition(
  latitude: number,
  longitude: number,
  accuracy?: number
): void {
  const position = makePosition(latitude, longitude, accuracy)
  const geoloc = geolocationPosition2GeoLoc(position)
  positionSend({ type: 'SET', geoloc })
}

export function usePosition(): null | GeoLoc {
  return useSelector(positionActor, (state) => state.context.position)
}

export function positionCbsStart(): void {
  actionCbs.position.add(() => positionSend({ type: 'WATCH' }))
}
