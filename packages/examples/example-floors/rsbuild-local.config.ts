import { defineConfig, mergeRsbuildConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'

import appFloorsConfig from '../../app-floors/rsbuild-local.config'
import appOsmConfig from '../../app-osm/rsbuild-local.config'
import libConfig from '../../lib/rsbuild-local.config'

export default mergeRsbuildConfig(
  libConfig,
  appFloorsConfig,
  appOsmConfig,
  defineConfig({
    plugins: [pluginReact()],
    server: {
      base: '',
      port: 5173,
    },
    html: {
      template: './index.html',
    },
    source: {
      entry: {
        index: './src/main.ts',
      },
    },
  })
)
