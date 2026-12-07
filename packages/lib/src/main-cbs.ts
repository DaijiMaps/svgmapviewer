/* eslint-disable functional/functional-parameters */
/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */
import { gameCbStart } from './lib/game/game-xstate'
import { quizCbsStart } from './lib/game/quiz-xstate'
import { namesCbsStart } from './lib/map/names'
import { positionCbsStart } from './lib/position/position-xstate'
import { searchCbsStart } from './lib/search/search-xstate'
import { styleCbsStart } from './lib/style/style-xstate'
import { fullscreenCbsStart } from './lib/ui/fullscreen'
import { uiCbsStart } from './lib/ui/ui-xstate'
import { floorsWorkerCbsStart } from './lib/viewer/floors/floors-worker'
import { floorsCbsStart } from './lib/viewer/floors/floors-xstate'
import { minimapCbsStart } from './lib/viewer/layout/style-minimap'
import { wheelCbsStart } from './lib/viewer/mouse/wheel-xstate'
import { scrollCbsStart } from './lib/viewer/scroll/scroll-xstate'
import { touchCbsStart } from './lib/viewer/touch/touch-xstate'
import { viewerCbsStart } from './lib/viewer/viewer-xstate'

export function startAllCbs(): void {
  floorsCbsStart()
  floorsWorkerCbsStart()
  fullscreenCbsStart()
  gameCbStart()
  minimapCbsStart()
  namesCbsStart()
  positionCbsStart()
  quizCbsStart()
  scrollCbsStart()
  searchCbsStart()
  styleCbsStart()
  touchCbsStart()
  uiCbsStart()
  viewerCbsStart()
  wheelCbsStart()
}
