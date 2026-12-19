#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = path.basename(fileURLToPath(import.meta.url))
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const programName = __filename.replace(/\.js$/, '')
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
