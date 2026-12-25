import { makeAlias } from '../lib/rsbuild-common.config'
import pkg from './package.json'

const alias = makeAlias(pkg, import.meta.dirname)

export default {
  vite: {
    resolve: {
      alias,
    },
  },
}
