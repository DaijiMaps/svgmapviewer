/* eslint-disable functional/no-expression-statements */
/* eslint-disable functional/no-return-void */

import type { GeoLoc } from '../geo/data-types'

import { geolocationPosition2GeoLoc } from '../geo/position'

export async function getGeolocationPosition(timeout: number): Promise<GeoLoc> {
  return new Promise((resolve, reject) => {
    function successCb(position: GeolocationPosition) {
      const geoloc = geolocationPosition2GeoLoc(position)
      resolve(geoloc)
    }
    function errorCb(error: GeolocationPositionError) {
      reject(error)
    }
    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout,
      maximumAge: 0,
    }
    navigator.geolocation.getCurrentPosition(successCb, errorCb, options)
  })
}

export async function startWatching(
  successCb: PositionCallback,
  errorCb: PositionErrorCallback,
  timeout: number
): Promise<number> {
  const options: PositionOptions = {
    enableHighAccuracy: true,
    timeout,
    maximumAge: 0,
  }
  return navigator.geolocation.watchPosition(successCb, errorCb, options)
}

export async function stopWatching(watchID: number): Promise<void> {
  return navigator.geolocation.clearWatch(watchID)
}
