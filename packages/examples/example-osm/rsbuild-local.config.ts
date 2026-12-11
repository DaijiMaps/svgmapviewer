import { defineConfig, mergeRsbuildConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'

import appFloorsConfig from '../../app-floors/rsbuild.config-local'
import appOsmConfig from '../../app-osm/rsbuild.config-local'
import libConfig from '../../lib/rsbuild.config-local'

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
