/* eslint-disable functional/no-expression-statements */
import { svgmapviewer } from 'svgmapviewer-app-floors'

import { floorsConfig } from './floors'
import { searchConfig } from './search'
import { origBoundingBox, origViewBox } from './viewbox'

svgmapviewer({
  root: 'root',
  title: 'Floor Map Test',
  origViewBox,
  origBoundingBox,
  zoomFactor: 2,
  floorsConfig,

  ...searchConfig,
  uiConfig: {
    showGuides: false,
    fastZoom: true,
    showMiniMap: true,
    miniMap: {
      areaPath: `m 10,0 h 150 v 100 h 50 V 300 H 60 V 250 H 10 Z`,
      scale: 0.2,
    },
  },
})
