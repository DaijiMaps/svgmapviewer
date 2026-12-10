import path from 'node:path'

import { type ResolveConfig } from '@rsbuild/core'

type Pkg = {
  name: string
  exports: Record<string, string>
}
type Alias = ResolveConfig['alias']

export function makeAlias(pkg: Pkg, dirname: string): Alias {
  const dir = (subdir: string): string => path.resolve(dirname, subdir)
  const entries = Object.entries(pkg.exports).map(([name, path]) => [
    name.replace(/^\./, pkg.name),
    dir(path.replace(/^\.\/dist\//, './src/').replace(/\.js$/, '.ts')),
  ])
  // XXX move index (.) to last in alias
  const alias = Object.fromEntries([...entries.slice(1), entries[0]])
  return alias
}
