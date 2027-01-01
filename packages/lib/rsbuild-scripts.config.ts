import { defineConfig } from '@rsbuild/core'

export default defineConfig({
  source: {
    entry: {
      regen_schema: './scripts/regen-schema.ts',
    },
    tsconfigPath: './tsconfig.node.json',
  },
  output: {
    target: 'node',
    module: true,
    cleanDistPath: false,
  },
})
