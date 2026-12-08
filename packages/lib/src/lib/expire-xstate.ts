import { createAtom, type Atom } from '@xstate/store'
import { createActor, emit, setup } from 'xstate'

import type { Cb } from './cb'

type Events = { readonly type: 'TICK' }
type Emitted = { readonly type: 'EXPIRE' }

const tickedAtom: Atom<boolean> = createAtom(false)

const expireMachine = setup({
  types: {
    events: {} as Events,
    emitted: {} as Emitted,
  },
  actions: {
    clear: () => tickedAtom.get() && tickedAtom.set(false),
    set: () => tickedAtom.get() || tickedAtom.set(true),
    expire: emit({ type: 'EXPIRE' }),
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
        TICK: { target: 'Empty' },
      },
    },
    Empty: {
      after: { DURATION: { actions: ['expire', 'clear'], target: 'Idle' } },
      on: {
        TICK: {
          guard: () => !tickedAtom.get(),
          actions: { type: 'set' },
          target: 'Active',
        },
      },
    },
    Active: {
      after: { DURATION: { target: 'Expired' } },
      on: {
        TICK: {
          actions: { type: 'set' },
          target: 'Restarting',
        },
      },
    },
    Restarting: { always: 'Active' },
    Expired: {
      always: { actions: ['expire', 'clear'], target: 'Idle' },
    },
  },
})

export interface Expire {
  tick: Cb
}

export function makeExpire(duration: number, cb: Cb): Expire {
  const machine = expireMachine.provide({
    delays: {
      DURATION: duration,
    },
  })
  const actor = createActor(machine)
  actor.on('EXPIRE', cb)
  actor.start()
  function tick() {
    actor.send({ type: 'TICK' })
  }
  return {
    tick,
  }
}
