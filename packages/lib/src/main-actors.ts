/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */
import { positionActorStart } from './lib/position/position-xstate'
import { searchActorStart } from './lib/search/search-xstate'
import { styleActorStart } from './lib/style/style-xstate'
import { themeStart } from './lib/theme'
import { uiActorStart } from './lib/ui/ui-xstate'
import { floorsActorStart } from './lib/viewer/floors/floors-xstate'
import { keyboardActorStart } from './lib/viewer/input/keyboard-xstate'
import { resizeActorStart } from './lib/viewer/layout/resize-xstate'
import { wheelActorStart } from './lib/viewer/mouse/wheel-xstate'
import { scrollActorStart } from './lib/viewer/scroll/scroll-xstate'
import { touchActorStart } from './lib/viewer/touch/touch-xstate'
import { viewerActorStart } from './lib/viewer/viewer-xstate'

export function startAllActors(): void {
  // reference & ensure all actors are started
  // for module dependency
  // (order doesn't matter)
  floorsActorStart()
  keyboardActorStart()
  positionActorStart()
  resizeActorStart()
  scrollActorStart()
  searchActorStart()
  styleActorStart()
  themeStart()
  touchActorStart()
  uiActorStart()
  viewerActorStart()
  wheelActorStart()
}
