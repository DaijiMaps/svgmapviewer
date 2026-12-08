import { createAtom, type Atom } from '@xstate/store'
/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/immutable-data */
/* eslint-disable functional/no-conditional-statements */
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */
/* eslint-disable functional/no-throw-statements */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import { keyboardSend } from './lib/viewer/input/keyboard-xstate'
import { touchingAtom } from './lib/viewer/touch/touch-xstate'
import { viewerModeAtom } from './lib/viewer/viewer-mode'
import { wheeleventmaskAtom } from './lib/viewer/viewer-xstate'
import { type SvgMapViewerConfig } from './types'

function findRoot(root: string): HTMLDivElement {
  const e = document.getElementById(root)
  if (e === null || !(e instanceof HTMLDivElement)) {
    throw new Error('#root not found!')
  }
  return e
}

const containerAtom: Atom<null | HTMLElement> = createAtom(null)

function getContainer(): HTMLElement {
  const a = containerAtom.get()
  if (a !== null) return a
  const b = document.querySelector('.container') as null | HTMLElement
  if (b !== null) {
    containerAtom.set(b)
    return b
  }
  throw new Error('.container not found!')
}

function blockWheel(ev: Readonly<WheelEvent>): boolean {
  const e = ev.target
  if (e instanceof HTMLDivElement && e.closest('#ui')) return false
  if (!(e instanceof HTMLDivElement)) throw new Error('unknown element!')
  if (wheeleventmaskAtom.get()) return true
  if (viewerModeAtom.get() !== 'panning') return false
  const c = getContainer()
  const {
    clientWidth: w,
    clientHeight: h,
    scrollWidth: sw,
    scrollHeight: sh,
    scrollLeft: l,
    scrollTop: t,
  } = c
  if (ev.deltaX !== 0 && w >= sw - 1) return true
  if (ev.deltaY !== 0 && h >= sh - 1) return true
  if (ev.deltaX < 0 && l <= 1) return true
  if (ev.deltaX > 0 && l + w >= sw - 1) return true
  if (ev.deltaY < 0 && t <= 1) return true
  if (ev.deltaY > 0 && t + h >= sh - 1) return true
  return false
}

function blockTouchMove(ev: Readonly<TouchEvent>): boolean {
  if (ev.target instanceof HTMLElement && ev.target.id === 'ui') return false
  if (wheeleventmaskAtom.get()) return true
  if (touchingAtom.get()) return true
  return false
}

function registerRootHandlers(e: Readonly<HTMLDivElement>): void {
  // XXX consume all wheel events
  // XXX to prevent Safari's horizontal scroll "history navigation"
  e.addEventListener(
    'wheel',
    function (ev) {
      if (blockWheel(ev)) ev.preventDefault()
    },
    { passive: false }
  )
  // XXX consume all contextmenu events
  e.addEventListener('contextmenu', function (ev) {
    ev.preventDefault()
  })
  /*
  XXX this masking attempt (don't move during touch) is not working
  e.onpointermove = function (ev) {
    if (touching) {
      ev.preventDefault()
    }
  }
  */
  // XXX prevent touch move during multi-touch
  e.addEventListener('touchmove', function (ev) {
    if (blockTouchMove(ev)) ev.preventDefault()
  })
  /*
  e.onmousedown = function (ev) {
    console.log('mousedown!', ev)
  }
  e.onmousemove = function (ev) {
    console.log('mousemove!', ev)
  }
  e.onmouseup = function (ev) {
    console.log('mouseup!', ev)
  }
  */
}

function setupDocument(title: string): void {
  document.title = title
  document.body.addEventListener(
    'keydown',
    function (ev) {
      keyboardSend({ type: 'DOWN', key: ev.key })
    },
    { passive: true }
  )
  document.body.addEventListener(
    'keyup',
    function (ev) {
      keyboardSend({ type: 'UP', key: ev.key })
    },
    { passive: true }
  )
}

export function root(config: Readonly<SvgMapViewerConfig>): void {
  const e = findRoot(config.root)
  registerRootHandlers(e)

  setupDocument(config.title)

  createRoot(e).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
