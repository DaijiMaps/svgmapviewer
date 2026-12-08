import { createAtom, type Atom } from '@xstate/store'
import { createActor, emit, setup } from 'xstate'

import type { Cb } from './cb'
import type { ScrollBusyCb } from './event/event-scroll-types'

type Events = { readonly type: 'TICK' } | { readonly type: 'EXPIRE' }
type Emitted =
  | { readonly type: 'EXPIRE' }
  | { readonly type: 'BUSY'; readonly busy: boolean }

const expireMachine = setup({
  types: {
    events: {} as Events,
    emitted: {} as Emitted,
  },
  guards: {
    isset: () => false,
  },
  actions: {
    clear: () => {},
    set: () => {},
    expire: emit({ type: 'EXPIRE' }),
    busy: emit({ type: 'BUSY', busy: true }),
    unbusy: emit({ type: 'BUSY', busy: false }),
  },
  delays: {
    DURATION: 500,
  },
}).createMachine({
  id: 'expire1',
  initial: 'Idle',
  states: {
    Idle: {
      on: {
        TICK: { target: 'Empty', actions: 'busy' },
      },
    },
    Empty: {
      on: {
        TICK: {
          guard: 'isset',
          actions: { type: 'set' },
          target: 'Active',
        },
        EXPIRE: {
          target: 'Expired',
        },
      },
    },
    Active: {
      on: {
        TICK: {
          actions: { type: 'set' },
          target: 'Restarting',
        },
        EXPIRE: {
          target: 'Expired',
        },
      },
    },
    Restarting: { always: 'Active' },
    Expired: {
      always: { actions: ['expire', 'clear', 'unbusy'], target: 'Idle' },
    },
  },
})

export interface Expire {
  tick: Cb
}

export function makeExpire(
  duration: number,
  expireCb?: Cb,
  busyCb?: ScrollBusyCb
): Expire {
  const timerAtom: Atom<null | number> = createAtom(null)
  const busyAtom: Atom<boolean> = createAtom(false)
  const machine = expireMachine.provide({
    guards: {
      isset: () => !busyAtom.get(),
    },
    actions: {
      clear: () => busyAtom.get() && busyAtom.set(false),
      set: () => busyAtom.get() || busyAtom.set(true),
    },
    delays: {
      DURATION: duration,
    },
  })
  const actor = createActor(machine)
  if (expireCb) actor.on('EXPIRE', () => expireCb())
  if (busyCb) actor.on('BUSY', ({ busy }) => busyCb(busy))
  actor.start()
  function tick() {
    const prevId = timerAtom.get()
    if (prevId !== null) clearTimeout(prevId)
    const id = setTimeout(() => {
      actor.send({ type: 'EXPIRE' })
    }, duration)
    timerAtom.set(id)
    actor.send({ type: 'TICK' })
  }
  return {
    tick,
  }
}
