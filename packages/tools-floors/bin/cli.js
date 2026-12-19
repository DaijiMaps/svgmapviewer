#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export function main(url) {
  const __basename = path.basename(fileURLToPath(url))
  const __dirname = path.dirname(fileURLToPath(url))

  const programName = __basename.replace(/\.js$/, '')
  const projectRoot = path.resolve(__dirname, '..')

  const args = [
    'run',
    '--project',
    projectRoot,
    programName,
    ...process.argv.slice(2),
  ]

  const result = spawnSync('uv', args, { stdio: 'inherit' })

  process.exit(result.status ?? 1)
}
