import { setConfigOps } from '../../config'
import type { SvgMapViewerConfig } from '../../types'
import { isShadowRootRendered } from '../dom'

export const UI_ROOT_ID = 'ui'

function isUiRendered(): boolean {
  return isShadowRootRendered(UI_ROOT_ID)
}

export function configIsUiRendered(
  cfg: Readonly<SvgMapViewerConfig>
): SvgMapViewerConfig {
  setConfigOps({ isUiRendered })
  return cfg
}
