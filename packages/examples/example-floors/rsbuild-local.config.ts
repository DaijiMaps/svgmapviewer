import { defineConfig, mergeRsbuildConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'

import appFloorsConfig from '../../app-floors/rsbuild-local.config'
import appOsmConfig from '../../app-osm/rsbuild-local.config'
import libConfig from '../../lib/rsbuild-local.config'
import config from './rsbuild.config'

export default mergeRsbuildConfig(
  libConfig,
  appFloorsConfig,
  appOsmConfig,
  config
)
