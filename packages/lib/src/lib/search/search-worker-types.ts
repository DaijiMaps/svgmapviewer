/* eslint-disable functional/no-return-void */
import type { SearchGeoReq } from '../../types/search'
import type { SearchAddress } from '../address'

import { type SearchContext } from './types'

export type SearchWorkerReq =
  | { type: 'INIT'; readonly entries: readonly SearchAddress[] }
  | { type: 'SEARCH'; readonly greq: SearchGeoReq }
export type SearchWorkerRes =
  | { type: 'INIT.DONE' }
  | { type: 'SEARCH.DONE'; readonly res: SearchAddress }
  | { type: 'SEARCH.ERROR'; readonly error: string }

export type DoSearch = {
  readonly type: 'SEARCH'
  readonly ctx: null | SearchContext
  readonly greq: Readonly<SearchGeoReq>
}

export interface SearchWorkerContext {
  readonly ctx: null | SearchContext
}

// eslint-disable-next-line functional/no-mixed-types
export interface SearchWorker extends Omit<
  Worker,
  'postMessage' | 'onmessage'
> {
  postMessage: (message: Readonly<SearchWorkerReq>) => void
  onmessage: null | ((event: Readonly<MessageEvent<SearchWorkerRes>>) => void)
}

// eslint-disable-next-line functional/no-mixed-types
export interface DedicatedSearchWorker extends Omit<
  DedicatedWorkerGlobalScope,
  'postMessage' | 'onmessage'
> {
  postMessage: {
    (
      message: Readonly<SearchWorkerRes>,
      transfer?: Readonly<Transferable[]>
    ): void
    (
      message: Readonly<SearchWorkerRes>,
      options?: Readonly<StructuredSerializeOptions>
    ): void
  }
  onmessage: ((event: Readonly<MessageEvent<SearchWorkerReq>>) => void) | null
}
