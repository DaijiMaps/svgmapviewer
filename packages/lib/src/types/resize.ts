import type { Layout } from '../lib/viewer/layout/layout'

export interface ResizeInfo {
  readonly layout: Readonly<Layout>
  readonly force: boolean
}
