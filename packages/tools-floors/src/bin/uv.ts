#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export function main(url: string) {
  const __path = fileURLToPath(url)
  const __basename = path.basename(__path, '.ts')
  const __dirname = path.dirname(__path)

  const projectRoot = path.resolve(__dirname, '..')

  const args = [
    'run',
    '--project',
    projectRoot,
    __basename,
    ...process.argv.slice(2),
  ]

  const result = spawnSync('uv', args, { stdio: 'inherit' })

  process.exit(result.status ?? 1)
}
