import { defineConfig, mergeRsbuildConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'

import appFloorsConfig from '../../app-floors/rsbuild.config-local'
import appOsmConfig from '../../app-osm/rsbuild.config-local'
import libConfig from '../../lib/rsbuild.config-local'
import config from './rsbuild.config-local'

export default mergeRsbuildConfig(
  libConfig,
  appFloorsConfig,
  appOsmConfig,
  config
)
