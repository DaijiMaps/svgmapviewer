export interface UiConfig {
  showGuides: boolean
  showRecenter?: boolean
  showRotate?: boolean
  fastZoom?: boolean
  showMiniMap?: boolean
  miniMap?: MiniMapConfig
}

export interface MiniMapConfig {
  areaPath?: string
  scale?: number
  zoomEps?: number
  frameStrokeWidth?: number
}
