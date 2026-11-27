import { createAtom, type Atom } from '@xstate/store'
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
import { wheeleventmaskAtom } from './lib/viewer/viewer-xstate'
import { type SvgMapViewerConfig } from './types'

const containerAtom: Atom<null | HTMLElement> = createAtom(null)

function getContainer(e: Readonly<HTMLElement>): HTMLElement {
  const a = containerAtom.get()
  if (a !== null) return a
  const b = e.querySelector('.container') as null | HTMLElement
  if (b !== null) {
    containerAtom.set(b)
    return b
  }
  throw new Error('.container not found!')
}

export function root(config: Readonly<SvgMapViewerConfig>): void {
  const e = document.getElementById(config.root)
  if (e === null) {
    throw new Error('#root not found!')
  }

  // XXX consume all wheel events
  // XXX to prevent Safari's horizontal scroll "history navigation"
  e.onwheel = function (ev) {
    const c = getContainer(e)
    if (ev.target instanceof HTMLElement && ev.target.id === 'ui') return
    if (c.clientWidth === c.scrollWidth || wheeleventmaskAtom.get()) {
      ev.preventDefault()
    }
  }
  // XXX consume all contextmenu events
  e.oncontextmenu = function (ev) {
    ev.preventDefault()
  }
  /*
  XXX this masking attempt (don't move during touch) is not working
  e.onpointermove = function (ev) {
    if (touching) {
      ev.preventDefault()
    }
  }
  */
  // XXX prevent touch move during multi-touch
  e.ontouchmove = function (ev) {
    if (wheeleventmaskAtom.get()) {
      if (ev.target instanceof HTMLDivElement && ev.target?.id === 'ui') {
        return
      }
      ev.preventDefault()
    } else if (!touchingAtom.get()) {
      return
    }
    ev.preventDefault()
  }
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

  document.title = config.title
  document.body.onkeydown = (ev) => keyboardSend({ type: 'DOWN', key: ev.key })
  document.body.onkeyup = (ev) => keyboardSend({ type: 'UP', key: ev.key })

  createRoot(e).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
