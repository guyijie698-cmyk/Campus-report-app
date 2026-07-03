/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ReportList from '../ReportList'
import { saveReports } from '../../lib/storage'
import { savePhoto } from '../../lib/db'
import type { Report } from '../../lib/storage'

function makeSeed(photoId: number): Report {
  return {
    id: photoId,
    title: 'Leaking faucet in Building C',
    description: '3rd-floor bathroom, west wing.',
    location: { lat: 37.7749, lng: -122.4194 },
    photoId,
    createdAt: photoId
  }
}

function renderList() {
  return render(
    <MemoryRouter>
      <ReportList />
    </MemoryRouter>
  )
}

describe('ReportList', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.spyOn(window, 'prompt').mockReturnValue(null)
  })

  it('shows the empty-state copy when there are no reports', () => {
    renderList()
    expect(screen.getByText(/No reports yet/i)).toBeInTheDocument()
  })

  it('renders title / description / location / time / Edit / Delete for a seeded report', async () => {
    const photoId = Date.now() + 1
    const seed = makeSeed(photoId)
    saveReports([seed])

    renderList()

    expect(
      screen.getByRole('heading', { name: /Leaking faucet in Building C/i })
    ).toBeInTheDocument()
    expect(
      screen.getByText('3rd-floor bathroom, west wing.')
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Latitude: 37\.7749, Longitude: -122\.4194/)
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Edit$/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Delete$/ })).toBeInTheDocument()
  })

  it('Delete removes the report from the list and from localStorage', async () => {
    const user = userEvent.setup()
    const photoId = Date.now() + 2
    const seed = makeSeed(photoId)
    saveReports([seed])

    renderList()

    await user.click(screen.getByRole('button', { name: /^Delete$/ }))

    await waitFor(() => {
      expect(screen.queryByText(/Leaking faucet/i)).not.toBeInTheDocument()
    })
    expect(screen.getByText(/No reports yet/i)).toBeInTheDocument()

    const raw = localStorage.getItem('reports')
    expect(raw).not.toBeNull()
    expect(JSON.parse(raw as string)).toEqual([])
  })

  it('async-loads a photo from IndexedDB and renders it', async () => {
    const photoId = Date.now() + 4
    const seed = makeSeed(photoId)
    const dataURL =
      'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA=='

    saveReports([seed])
    await savePhoto(seed.photoId!, dataURL)

    renderList()

    await waitFor(() => {
      const img = document.querySelector(
        'img'
      ) as HTMLImageElement | null
      expect(img).not.toBeNull()
      expect(img!.getAttribute('src')).toBe(dataURL)
      expect(img!.getAttribute('width')).toBe('200')
    })
  })
})
