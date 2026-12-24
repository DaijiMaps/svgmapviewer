#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export function main(url: string) {
  const res1 = spawnSync('inkscape', ['--user-data-directory'])
  const userPath = `${res1.stdout.toString()}/extensions`
  const res2 = spawnSync('inkscape', ['--system-data-directory'])
  const systemPath = `${res2.stdout.toString()}/extensions`

  const __path = fileURLToPath(url)
  const __basename = path.basename(__path, '.ts')
  const __dirname = path.dirname(__path)

  const program = path.resolve(
    `${__dirname}/../../inkscape/extensions/${__basename}.py`
  )

  const args = [
    `PYTHONPATH=${userPath}:${systemPath}`,
    'python3',
    program,
    ...process.argv.slice(2),
  ]

  const result = spawnSync('env', args, { stdio: 'inherit' })

  process.exit(result.status ?? 1)
}
