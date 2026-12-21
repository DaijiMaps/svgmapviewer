import { defineConfig } from '@rsbuild/core'

export default defineConfig({
  source: {
    entry: {
      'resolve-addresses': './src/resolve-addresses.ts',
      measure: './src/measure.ts',
    },
    tsconfigPath: './tsconfig.app.json',
  },
  output: {
    target: 'node',
    module: true,
    externals: ['playwright', 'playwright-core'],
  },
})
