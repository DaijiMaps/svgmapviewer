import { pluginReact } from '@rsbuild/plugin-react'
import { defineConfig } from '@rslib/core'

import pkg from './package.json'
import { makeDefine } from './rsbuild-common.config'

const define = makeDefine(pkg)

export default defineConfig({
  plugins: [pluginReact()],
  lib: [
    {
      format: 'esm',
      syntax: 'esnext',
      // bundleless
      bundle: false,
      // bundleless
      dts: {
        bundle: false,
        distPath: './dist',
      },
    },
  ],
  source: {
    // bundleless
    define,
    entry: {
      index: ['src/**/*.{ts,tsx}', '!src/**/*.test.*', '!src/**/*-fixtures.ts'],
    },
    tsconfigPath: './tsconfig.app.json',
  },
})
