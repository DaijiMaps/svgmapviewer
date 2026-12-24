import { defineConfig } from '@rsbuild/core'

export default defineConfig({
  source: {
    entry: {
      // tools
      uv: './src/bin/uv.ts',
      collect_floors: './src/bin/collect_floors.ts',
      gen_labels: './src/bin/gen_labels.ts',
      gen_labels_svg: './src/bin/gen_labels_svg.ts',
      gen_names: './src/bin/gen_names.ts',
      gen_names_fixup: './src/bin/gen_names_fixup.ts',
      inkex: './src/bin/inkex.ts',
      resolve_labels: './src/bin/resolve_labels.ts',
      //
      'resolve-addresses': './src/resolve-addresses.ts',
      measure: './src/measure.ts',
      // inkex
      resolve_shops: './src/bin/resolve_shops.ts',
    },
    tsconfigPath: './tsconfig.app.json',
  },
  output: {
    target: 'node',
    module: true,
    externals: ['playwright', 'playwright-core'],
  },
})
