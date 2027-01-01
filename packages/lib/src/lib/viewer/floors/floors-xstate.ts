import { useSelector } from '@xstate/react'
import { createAtom, type Atom } from '@xstate/store'
import { assign, createActor, emit, setup } from 'xstate'

import type { SvgMapViewerConfig } from '../../../types'

import { floorCbs, notifyFloor } from '../../event/event-floor'
import { globalCbs } from '../../event/event-global'
import {
  floorUrls,
  type FloorsContext,
  type FloorsEmits,
  type FloorsEvents,
  type Init,
} from './floors-types'
import {
  updateFloorRefsInit,
  updateFloorRefsLoad,
  updateFloorRefsSwitch,
} from './style'

export const fidxAtom: Atom<number> = createAtom(0)
export const urlsAtom: Atom<Map<string, string>> = createAtom(new Map())

const floorsMachine = setup({
  types: {
    context: {} as FloorsContext,
    events: {} as FloorsEvents,
    emitted: {} as FloorsEmits,
  },
  actions: {
    // assign
    init: assign({
      nfloors: (_, { fcfg }: Init) => fcfg.floors.length,
      nurls: (_, { fcfg }: Init) => floorUrls(fcfg).length,
      fidx: (_, { fcfg }: Init) => fcfg.initialFidx,
    }),
    load: assign({
      urls: ({ context }, { name }: { name: string }) =>
        new Set(context.urls.add(name)),
    }),
    select: assign({
      fidx: (_, { idx }: { idx: number }) => idx,
      prevFidx: ({ context }) => context.fidx,
    }),
    selectDone: assign({
      prevFidx: null,
    }),
    // emit
    notifyInitDone: emit((_, params: Init) => ({
      ...params,
      type: 'INIT.DONE',
    })),
    notifyLock: emit((_, { idx }: { idx: number }) => ({
      type: 'LOCK',
      idx,
    })),
    notifySelectDone: emit((_, { idx }: { idx: number }) => ({
      type: 'SELECT.DONE',
      idx,
    })),
    // others
    saveFidx: ({ context: { fidx } }) => fidxAtom.set(fidx),
    saveUrl: (_, { name, url }: { name: string; url: string }) =>
      urlsAtom.set((prev) => new Map(prev.set(name, url))),
    updateInit: () => updateFloorRefsInit(),
    updateLoad: ({ context: { fidx } }) => updateFloorRefsLoad(fidx),
    updateSwitch: ({ context: { fidx, prevFidx } }) =>
      updateFloorRefsSwitch(fidx, prevFidx),
  },
}).createMachine({
  id: 'floors1',
  context: {
    nfloors: 0,
    nurls: 0,
    urls: new Set(),
    fidx: 0,
    prevFidx: null,
  },
  initial: 'Uninited',
  states: {
    Uninited: {
      on: {
        INIT: {
          actions: [
            { type: 'init', params: ({ event }) => event },
            'saveFidx',
            'updateInit',
            {
              type: 'notifyInitDone',
              params: ({ event }) => event,
            },
          ],
          target: 'Loading',
        },
      },
    },
    Loading: {
      on: {
        IMAGE: {
          actions: [
            {
              type: 'load',
              params: ({ event }) => event,
            },
            {
              type: 'saveUrl',
              params: ({ event: { name, url } }) => ({ name, url }),
            },
          ],
          target: 'Loaded',
        },
      },
    },
    Loaded: {
      always: [
        {
          guard: ({ context }) => context.nurls === context.urls.size,
          actions: 'updateLoad',
          target: 'Animating',
        },
        'Loading',
      ],
    },
    Starting: {
      always: [
        { guard: ({ context }) => context.nfloors > 1, target: 'Idle' },
        { target: 'Sleeping' },
      ],
    },
    Idle: {
      on: {
        CLICK: {
          guard: ({ context, event }) =>
            context.prevFidx === null && context.fidx !== event.idx,
          actions: {
            type: 'notifyLock',
            params: ({ event }) => event,
          },
        },
        'LEVEL.UP': {
          guard: ({ context }) => context.fidx + 1 <= context.nurls - 1,
          actions: {
            type: 'notifyLock',
            params: ({ context }) => ({ idx: context.fidx + 1 }),
          },
        },
        'LEVEL.DOWN': {
          guard: ({ context }) => context.fidx - 1 >= 0,
          actions: {
            type: 'notifyLock',
            params: ({ context }) => ({ idx: context.fidx - 1 }),
          },
        },
        SELECT: {
          guard: ({ context, event }) => context.fidx !== event.idx,
          actions: [
            {
              type: 'select',
              params: ({ event }) => event,
            },
            'saveFidx',
            'updateSwitch',
          ],
          target: 'Animating',
        },
      },
    },
    Sleeping: {},
    Animating: {
      on: {
        'ANIMATION.END': {
          guard: ({ context, event }) => context.fidx === event.idx,
          actions: {
            type: 'notifySelectDone',
            params: ({ event }) => event,
          },
        },
        // XXX receive one DONE event
        // XXX (receiving two without race is difficult/complex)
        'SELECT.DONE': {
          actions: ['selectDone', 'updateSwitch'],
          target: 'Starting',
        },
      },
    },
  },
})

const floorsActor = createActor(floorsMachine)

floorsActor.on('INIT.DONE', ({ base, fcfg }) =>
  notifyFloor.init({ fcfg, base })
)
floorsActor.on('LOCK', ({ idx }) => {
  notifyFloor.lock(idx)
})
floorsActor.on('SELECT.DONE', ({ idx }) => {
  notifyFloor.selectDone(idx)
})

export function floorsActorStart(): void {
  floorsActor.start()
}

export function useFloorsContext<T>(f: (ctx: Readonly<FloorsContext>) => T): T {
  return useSelector(floorsActor, (state) => f(state.context))
}

export function floorsSend(ev: FloorsEvents): void {
  floorsActor.send(ev)
}

// handlers

export function floorsCbsStart(): void {
  globalCbs.init.add((cfg: Readonly<SvgMapViewerConfig>) => {
    if (cfg.floorsConfig) {
      floorsSend({
        type: 'INIT',
        fcfg: cfg.floorsConfig,
        base: cfg.base,
      })
    }
  })
  floorCbs.select.add((idx: number) => floorsSend({ type: 'SELECT', idx }))
  floorCbs.selectDone.add((idx: number) =>
    floorsSend({ type: 'SELECT.DONE', idx })
  )
}
