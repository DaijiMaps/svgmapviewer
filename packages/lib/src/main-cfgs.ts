import { configGeoCoord } from './lib/geo/coord'
import { configIsUiRendered } from './lib/ui/ui-react'
import { configIsContainerRendered } from './lib/viewer/viewer-react'
import type { CfgCb } from './types'

export const allCfgCbs: CfgCb[] = [
  configGeoCoord,
  configIsContainerRendered,
  configIsUiRendered,
]
