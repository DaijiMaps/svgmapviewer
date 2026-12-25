import { mergeConfig } from 'astro/config'

import appFloorsConfig from '../../app-floors/astro-local.config'
import libConfig from '../../lib/astro-local.config'
import config from './astro.config.mjs'

export default mergeConfig(config, mergeConfig(libConfig, appFloorsConfig))
