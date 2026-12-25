import pkg from './package.json'
import { makeAlias, makeDefine } from './rsbuild-common.config'

const alias = makeAlias(pkg, import.meta.dirname)
const define = makeDefine(pkg)

export default {
  vite: {
    define,
    resolve: {
      alias,
    },
  },
}
