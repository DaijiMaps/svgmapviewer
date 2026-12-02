import { type VecMap } from './touch'
import { useTouchContext } from './touch-xstate'

export function useTouchesVecs(): VecMap {
  return useTouchContext().touches.vecs
}
export function useTouchesZ(): null | number {
  return useTouchContext().touches.z
}
