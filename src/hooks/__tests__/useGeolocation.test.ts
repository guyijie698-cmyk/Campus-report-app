/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useGeolocation } from '../useGeolocation'

function installGeolocationMock(opts: {
  success?: { lat: number; lng: number }
  error?: boolean
} = {}) {
  const getCurrentPosition = vi.fn(
    (
      success: (pos: { coords: { latitude: number; longitude: number } }) => void,
      error: () => void
    ) => {
      if (opts.error) {
        error()
      } else if (opts.success) {
        success({
          coords: {
            latitude: opts.success.lat,
            longitude: opts.success.lng
          }
        })
      }
    }
  )

  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: { getCurrentPosition }
  })

  return getCurrentPosition
}

describe('useGeolocation', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('reports success text in the form "Latitude: x, Longitude: y"', async () => {
    installGeolocationMock({ success: { lat: 51.5074, lng: -0.1278 } })

    const { result } = renderHook(() => useGeolocation())

    await act(async () => {
      result.current.requestLocation()
    })

    expect(result.current.status.kind).toBe('success')
    if (result.current.status.kind === 'success') {
      expect(result.current.status.text).toBe(
        'Latitude: 51.5074, Longitude: -0.1278'
      )
      expect(result.current.coords).toEqual({ lat: 51.5074, lng: -0.1278 })
    }
  })

  it('reports an error text when the browser callback fails', async () => {
    installGeolocationMock({ error: true })

    const { result } = renderHook(() => useGeolocation())

    await act(async () => {
      result.current.requestLocation()
    })

    expect(result.current.status.kind).toBe('error')
    if (result.current.status.kind === 'error') {
      expect(result.current.status.text).toBe('Unable to get location')
    }
    expect(result.current.coords).toBeNull()
  })

  it('reports an unsupported message when navigator.geolocation is missing', () => {
    const bareNavigator = {} as unknown as Navigator
    vi.stubGlobal('navigator', bareNavigator)

    const { result } = renderHook(() => useGeolocation())

    act(() => {
      result.current.requestLocation()
    })

    expect(result.current.status.kind).toBe('unsupported')
    if (result.current.status.kind === 'unsupported') {
      expect(result.current.status.text).toBe(
        'Geolocation is not supported by this browser'
      )
    }
  })

  it('reset() returns the hook to its idle state', async () => {
    installGeolocationMock({ success: { lat: 1, lng: 2 } })

    const { result } = renderHook(() => useGeolocation())
    await act(async () => {
      result.current.requestLocation()
    })
    expect(result.current.status.kind).toBe('success')

    act(() => {
      result.current.reset()
    })
    expect(result.current.status.kind).toBe('idle')
  })
})
