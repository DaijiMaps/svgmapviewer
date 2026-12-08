import { useSelector } from '@xstate/react'
import { assign, createActor, emit, fromPromise, setup } from 'xstate'

import { type BoxBox } from '../../box/prefixed'
import { notifyScroll, scrollCbs } from '../../event/event-scroll'
import { makeExpire, type Expire } from '../../expire-xstate'
import { tag } from '../../style/tag'
import { setCurrentScroll } from './scroll'
import {
  type ScrollContext,
  type ScrollEmitted,
  type ScrollEvent,
} from './scroll-types'
import { getScrollContainerRefs1, updateScrollContainerRefs1 } from './style'

const scrollMachine = setup({
  types: {} as {
    events: ScrollEvent
    emitted: ScrollEmitted
    context: ScrollContext
  },
  actions: {
    getScroll: assign({
      scroll: ({ context }) => {
        const b = getScrollContainerRefs1('container')
        return b ?? context.scroll
      },
    }),
    syncScroll: (_, { pos }: { pos: BoxBox }) =>
      updateScrollContainerRefs1(pos, 'container'),
  },
  actors: {
    syncScrollLogic: fromPromise<boolean, null | BoxBox>(async ({ input }) => {
      if (input === null) {
        throw new Error('input is null')
      }
      //const ok = syncScroll(input)
      const ok = updateScrollContainerRefs1(input, 'container')
      if (!ok) {
        throw new Error('syncScroll failed')
      }
      return true
    }),
  },
}).createMachine({
  id: 'scroll',
  initial: 'Idle',
  context: { dest: null, scroll: null },
  states: {
    Idle: {
      on: {
        SYNC: {
          actions: [
            {
              type: 'syncScroll',
              params: ({ event }) => ({
                pos: event.pos,
              }),
            },
          ],
        },
        GET: {
          actions: [
            'getScroll',
            emit(({ context: { scroll } }) => ({
              type: 'SCROLL.GET.DONE',
              scroll,
            })),
          ],
        },
        SYNCSYNC: {
          actions: assign({
            dest: ({ event }) => event.pos,
          }),
          target: 'Syncing',
        },
      },
    },
    Syncing: {
      invoke: [
        {
          src: 'syncScrollLogic',
          systemId: 'syncscroll1',
          input: ({ context }) => context.dest,
          onDone: {
            actions: [
              'getScroll',
              emit(({ context: { scroll } }) => ({
                type: 'SCROLL.SYNCSYNC.DONE',
                scroll,
              })),
              assign({
                dest: null,
              }),
            ],
            target: 'Idle',
          },
          onError: {
            target: 'Retrying',
          },
        },
      ],
    },
    Retrying: {
      after: {
        1000: {
          // re-enter to re-invoke
          target: 'Syncing',
        },
      },
    },
  },
})

const scrollActor = createActor(scrollMachine, {
  systemId: 'system-scroll1',
})

export function scrollActorStart(): void {
  scrollActor.start()
}

export function scrollSend(ev: ScrollEvent): void {
  scrollActor.send(ev)
}

scrollActor.on('SCROLL.GET.DONE', ({ scroll }) => notifyScroll.getDone(scroll))
scrollActor.on('SCROLL.SYNCSYNC.DONE', ({ scroll }) =>
  notifyScroll.syncSyncDone(scroll)
)

const expire: Expire = makeExpire(
  200,
  notifyScroll.eventExpire,
  notifyScroll.busy
)

export const scrollLockRefs: Map<string, HTMLElement | SVGElement> = new Map()

export function scrollCbsStart(): void {
  scrollCbs.eventTick.add(setCurrentScroll)
  scrollCbs.eventTick.add(expire.tick)
  scrollCbs.busy.add((busy) =>
    Array.from(scrollLockRefs, ([, e]) => tag(e, 'locked', busy))
  )
  scrollCbs.get.add((): void => scrollSend({ type: 'GET' }))
  scrollCbs.sync.add((pos: Readonly<BoxBox>): void =>
    scrollSend({ type: 'SYNC', pos })
  )
  scrollCbs.syncSync.add((pos: Readonly<BoxBox>): void =>
    scrollSend({ type: 'SYNCSYNC', pos })
  )
}

export function useScrollValue(): string {
  return useSelector(scrollActor, (s) => JSON.stringify(s.value))
}
