/* eslint-disable functional/no-return-void */
import type { SearchData, SearchSvgReq, SearchRes } from '../../types/search'
import type { SearchCbs } from './event-search-types'

import { notifyCbs } from '../cb'

export const searchCbs: SearchCbs = {
  start: new Set(),
  end: new Set(),
  endDone: new Set(),
}

export const notifySearch = {
  start: (req: Readonly<SearchSvgReq>): void => notifyCbs(searchCbs.start, req),
  end: (res: Readonly<null | SearchRes>): void => notifyCbs(searchCbs.end, res),
  endDone: (data: Readonly<SearchData>): void =>
    notifyCbs(searchCbs.endDone, data),
}
