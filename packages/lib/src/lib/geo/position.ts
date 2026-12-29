import type { VecVec } from '../vec/prefixed'
import type { GeoLoc, LonLat } from './data-types'

export function geolocationPosition2GeoLoc(
  position: GeolocationPosition
): GeoLoc {
  const geoloc: GeoLoc = {
    coord: {
      lat: position.coords.latitude,
      lon: position.coords.longitude,
    },
    accuracy: position.coords.accuracy,
    timestamp: position.timestamp,
  }
  return geoloc
}

export function lonLat2Vec({ lon: x, lat: y }: LonLat): VecVec {
  return { x, y }
}
