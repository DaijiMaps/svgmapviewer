import { defineConfig } from '@rsbuild/core'

import pkg from './package.json'
import { makeAlias, makeDefine } from './rsbuild-common.config'

const alias = makeAlias(pkg, __dirname)
const define = makeDefine(pkg)

export default defineConfig({
  source: {
    define,
  },
  resolve: {
    alias,
  },
})
