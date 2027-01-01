import { assign, createActor, emit, setup } from 'xstate'

import type { Dir } from '../../../types/dir'

import { notifyAction } from '../../event/event-action'
import { notifyTouch } from '../../event/event-touch'
import { floorsSend } from '../floors/floors-xstate'
import { keyToZoom } from './key'
import {
  type KeyboardEmits as Emits,
  type KeyboardEvents as Events,
  type KeyboardContext as Context,
} from './keyboard-types'
import { modClr, modSet } from './mod'

const keyboardMachine = setup({
  types: {
    context: {} as Context,
    events: {} as Events,
    emitted: {} as Emits,
  },
  guards: {
    shouldReset: ({ event: { key } }) => key === 'r',
    shouldRecenter: ({ event: { key } }) => key === 'c',
    shouldRotate: ({ event: { key } }) => key === 't',
    shouldZoom: ({ event: { key } }) => keyToZoom(key) !== 0,
    shouldFloorLevelUp: ({ event: { key } }) => key === 'u',
    shouldFloorLevelDown: ({ event: { key } }) => key === 'd',
  },
  actions: {
    reset: emit({ type: 'RESET' }),
    recenter: emit({ type: 'RECENTER' }),
    rotate: emit({ type: 'ROTATE' }),
    zoom: emit((_, { z }: { z: Dir }) => ({
      type: z > 0 ? 'ZOOM.IN' : z < 0 ? 'ZOOM.OUT' : 'NOP',
    })),
    floorLevelUp: emit({ type: 'FLOOR.LEVEL.UP' }),
    floorLevelDown: emit({ type: 'FLOOR.LEVEL.DOWN' }),
    handleDown: assign({
      prevMod: ({ context }) => context.mod,
      mod: ({ context, event }) => modSet(context.mod, event.key),
    }),
    handleUp: assign({
      prevMod: ({ context }) => context.mod,
      mod: ({ context, event }) => modClr(context.mod, event.key),
    }),
    emitCtrl: emit(({ context }) => ({
      type: 'CTRL',
      prevOn: context.prevMod.control,
      on: context.mod.control,
    })),
  },
}).createMachine({
  id: 'keyboard1',
  context: {
    prevMod: {
      shift: false,
      alt: false,
      control: false,
    },
    mod: {
      shift: false,
      alt: false,
      control: false,
    },
  },
  initial: 'Idle',
  states: {
    Idle: {
      on: {
        DOWN: {
          actions: ['handleDown', 'emitCtrl'],
        },
        UP: [
          {
            guard: 'shouldReset',
            actions: 'reset',
          },
          {
            guard: 'shouldRecenter',
            actions: 'recenter',
          },
          {
            guard: 'shouldRotate',
            actions: 'rotate',
          },
          {
            guard: 'shouldZoom',
            actions: {
              type: 'zoom',
              params: ({ event: { key } }): { z: Dir } => ({
                z: keyToZoom(key),
              }),
            },
          },
          {
            guard: 'shouldFloorLevelUp',
            actions: 'floorLevelUp',
          },
          {
            guard: 'shouldFloorLevelDown',
            actions: 'floorLevelDown',
          },
          {
            actions: ['handleUp', 'emitCtrl'],
          },
        ],
      },
    },
  },
})

const keyboardActor = createActor(keyboardMachine)

keyboardActor.on('CTRL', ({ on }) => notifyTouch.ctrl(on))

export function keyboardActorStart(): void {
  keyboardActor.start()
}

export function keyboardSend(ev: Events): void {
  keyboardActor.send(ev)
}

keyboardActor.on('RESET', notifyAction.reset)
keyboardActor.on('RECENTER', notifyAction.recenter)
keyboardActor.on('ROTATE', notifyAction.rotate)
keyboardActor.on('ZOOM.IN', () => notifyAction.zoom({ p: null, z: 1 }))
keyboardActor.on('ZOOM.OUT', () => notifyAction.zoom({ p: null, z: -1 }))
keyboardActor.on('FLOOR.LEVEL.UP', () => floorsSend({ type: 'LEVEL.UP' }))
keyboardActor.on('FLOOR.LEVEL.DOWN', () => floorsSend({ type: 'LEVEL.DOWN' }))
