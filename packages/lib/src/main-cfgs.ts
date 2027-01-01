import type { CfgCb } from './types'

import { configGeoCoord } from './lib/geo/coord'
import { configIsUiRendered } from './lib/ui/ui-react'
import { configIsContainerRendered } from './lib/viewer/viewer-react'

export const allCfgCbs: CfgCb[] = [
  configGeoCoord,
  configIsContainerRendered,
  configIsUiRendered,
]
