/* eslint-disable functional/no-return-void */
/* eslint-disable functional/no-expression-statements */
import { createAtom, type Atom } from '@xstate/store'

import { notifyStyle } from '../event/event-style'
import type { ViewerMode } from './viewer-types'

export const viewerModeAtom: Atom<ViewerMode> =
  createAtom<ViewerMode>('panning')

viewerModeAtom.subscribe((mode: ViewerMode) => notifyStyle.mode(mode))

// fast zoom

export const fastZoomAtom: Atom<boolean> = createAtom(false)
