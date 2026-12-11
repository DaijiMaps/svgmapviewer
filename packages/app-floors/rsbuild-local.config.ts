import { defineConfig } from '@rsbuild/core'

import { makeAlias } from '../lib/rsbuild-common.config'
import pkg from './package.json'

const alias = makeAlias(pkg, __dirname)

export default defineConfig({
  resolve: {
    alias,
  },
})
