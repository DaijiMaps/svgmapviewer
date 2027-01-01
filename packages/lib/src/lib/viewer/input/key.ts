import type { Dir } from '../../../types/dir'

import { type Vec } from '../../vec'

export function keyToDir(key: string): Vec {
  return {
    x: key === 'h' ? 1 : key === 'l' ? -1 : 0,
    y: key === 'k' ? 1 : key === 'j' ? -1 : 0,
  }
}

export function keyToZoom(key: string): Dir | 0 {
  return '=+iIzZ'.indexOf(key) >= 0 ? 1 : '-_oOxX'.indexOf(key) >= 0 ? -1 : 0
}
