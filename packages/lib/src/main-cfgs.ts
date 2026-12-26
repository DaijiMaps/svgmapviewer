import { configGeoEstimate } from './lib/geo/ref-ctx'
import { configIsUiRendered } from './lib/ui/ui-react'
import { configIsContainerRendered } from './lib/viewer/viewer-react'
import type { CfgCb } from './types'

export const allCfgCbs: CfgCb[] = [
  configGeoEstimate,
  configIsContainerRendered,
  configIsUiRendered,
]
