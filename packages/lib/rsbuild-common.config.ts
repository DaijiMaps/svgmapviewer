import path from 'node:path'

type Pkg = {
  name: string
  version: string
  exports: Record<string, string>
  repository?: {
    url: string
  }
}

type E = [string, string]

export function makeAlias(pkg: Pkg, dirname: string): Record<string, string> {
  const dir = (subdir: string): string => path.resolve(dirname, subdir)
  const mapName = (s: string) => s.replace(/^\./, pkg.name)
  const mapPath = (s: string) =>
    s.replace(/^\.\/dist\//, './src/').replace(/\.js$/, '.ts')
  const conv = ([name, path]: E): E => [mapName(name), dir(mapPath(path))]
  const reorder = (xs: E[]): E[] => [...xs.slice(1), xs[0]]

  const entries = Object.entries(pkg.exports).map(conv)
  // XXX move index (.) to last in alias
  const alias = Object.fromEntries(reorder(entries))
  return alias
}

export function makeDefine(pkg: Pkg): Record<string, string | undefined> {
  return {
    'process.env.VERSION': JSON.stringify(pkg.version),
    'process.env.GITHUB': pkg.repository
      ? JSON.stringify(pkg.repository.url)
      : undefined,
  }
}
