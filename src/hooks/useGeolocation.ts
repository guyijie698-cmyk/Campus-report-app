import { useCallback, useState } from 'react'

export interface GeolocationCoords {
  lat: number
  lng: number
}

export type GeolocationStatus =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | {
      kind: 'success'
      coords: GeolocationCoords
      text: string
    }
  | { kind: 'error'; text: string }
  | { kind: 'unsupported'; text: string }

const TEXT_SUCCESS = (lat: number, lng: number) =>
  `Latitude: ${lat}, Longitude: ${lng}`
const TEXT_ERROR = 'Unable to get location'
const TEXT_UNSUPPORTED =
  'Geolocation is not supported by this browser'

export function useGeolocation() {
  const [status, setStatus] = useState<GeolocationStatus>({ kind: 'idle' })

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setStatus({ kind: 'unsupported', text: TEXT_UNSUPPORTED })
      return
    }

    setStatus({ kind: 'loading' })

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setStatus({
          kind: 'success',
          coords: { lat, lng },
          text: TEXT_SUCCESS(lat, lng)
        })
      },
      () => {
        setStatus({ kind: 'error', text: TEXT_ERROR })
      }
    )
  }, [])

  const reset = useCallback(() => {
    setStatus({ kind: 'idle' })
  }, [])

  return {
    status,
    coords: status.kind === 'success' ? status.coords : null,
    requestLocation,
    reset
  }
}
