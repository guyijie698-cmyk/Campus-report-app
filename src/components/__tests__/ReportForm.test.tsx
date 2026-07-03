/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ReportForm from '../ReportForm'
import ReportList from '../ReportList'
import { getReports } from '../../lib/storage'

function mockGeolocationSuccess(lat: number, lng: number) {
  const getCurrentPosition = vi.fn(
    (
      success: (pos: { coords: { latitude: number; longitude: number } }) => void
    ) => {
      success({ coords: { latitude: lat, longitude: lng } })
    }
  )
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: { getCurrentPosition }
  })
  return getCurrentPosition
}

function renderForm() {
  return render(
    <MemoryRouter initialEntries={['/report']}>
      <Routes>
        <Route path="/report" element={<ReportForm />} />
        <Route path="/" element={<ReportList />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('ReportForm', () => {
  beforeEach(() => {
    localStorage.clear()
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: undefined
    })
    vi.spyOn(window, 'alert').mockImplementation(() => {})
  })

  it('renders the four key controls (title, description, getLocation, photo)', () => {
    renderForm()

    expect(screen.getByLabelText(/Issue Title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Description/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Get Location/i })
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/Take \/ Upload Photo/i)).toBeInTheDocument()
  })

  it('shows a "Latitude: …, Longitude: …" string after clicking Get Location', async () => {
    const user = userEvent.setup()
    mockGeolocationSuccess(35.6895, 139.6917)

    renderForm()

    await user.click(screen.getByRole('button', { name: /Get Location/i }))

    const locationText = await screen.findByText(/Latitude: 35\.6895/)
    expect(locationText.textContent).toMatch(
      /Latitude: 35\.6895, Longitude: 139\.6917/
    )
  })

  it('submitting a filled form writes a report row to localStorage', async () => {
    const user = userEvent.setup()
    mockGeolocationSuccess(48.8566, 2.3522)

    renderForm()

    await user.click(screen.getByRole('button', { name: /Get Location/i }))
    await screen.findByText(/Latitude: 48\.8566/)

    await user.type(
      screen.getByLabelText(/Issue Title/i),
      'Broken projector in room 204'
    )
    await user.type(
      screen.getByLabelText(/Description/i),
      'Bulb is out, classroom unusable.'
    )

    await user.click(screen.getByRole('button', { name: /Submit Report/i }))

    await waitFor(() => {
      const reports = getReports()
      expect(reports).toHaveLength(1)
    })

    const [report] = getReports()
    expect(report.title).toBe('Broken projector in room 204')
    expect(report.description).toBe('Bulb is out, classroom unusable.')
    expect(report.location).toEqual({ lat: 48.8566, lng: 2.3522 })
    expect(typeof report.id).toBe('number')
    expect(typeof report.createdAt).toBe('number')
  })

  it('submitting without a photo still saves a report (photoId is null)', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.type(screen.getByLabelText(/Issue Title/i), 'Wi-Fi flaky')
    await user.type(screen.getByLabelText(/Description/i), 'Library, 2nd floor.')

    await user.click(screen.getByRole('button', { name: /Submit Report/i }))

    await waitFor(() => {
      const reports = getReports()
      expect(reports).toHaveLength(1)
    })
    expect(getReports()[0].photoId).toBeNull()
    expect(getReports()[0].location).toBeNull()
  })
})
