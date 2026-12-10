import { defineConfig } from '@rsbuild/core'

import pkg from './package.json'
import { makeAlias } from './rsbuild-common.config'

const alias = makeAlias(pkg, __dirname)

export const define = {
  'process.env.VERSION': JSON.stringify(pkg.version),
  'process.env.GITHUB': JSON.stringify(pkg.repository.url),
}

export default defineConfig({
  source: {
    define,
  },
  resolve: {
    alias,
  },
})
