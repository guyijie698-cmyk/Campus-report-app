import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGeolocation } from '../hooks/useGeolocation'
import { compressImage } from '../utils/compress'
import { addReport } from '../lib/storage'
import { savePhoto } from '../lib/db'

export default function ReportForm() {
  const navigate = useNavigate()
  const { status, requestLocation, reset } = useGeolocation()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const locationText =
    status.kind === 'idle'
      ? 'Location not selected'
      : status.kind === 'loading'
        ? 'Getting location…'
        : status.text

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)

    try {
      const reportId = Date.now()
      const coords = status.kind === 'success' ? status.coords : null
      let photoId: number | null = null

      if (photoFile) {
        const compressed = await compressImage(photoFile)
        await savePhoto(reportId, compressed)
        photoId = reportId
      }

      addReport({
        id: reportId,
        title,
        description,
        location: coords ? { lat: coords.lat, lng: coords.lng } : null,
        photoId,
        createdAt: Date.now()
      })

      setTitle('')
      setDescription('')
      setPhotoFile(null)
      reset()
      navigate('/')
    } catch (err) {
      console.error('Submit failed:', err)
      window.alert('Failed to submit report')
      setSubmitting(false)
    }
  }

  return (
    <form id="reportForm" onSubmit={handleSubmit}>
      <label htmlFor="title">Issue Title</label>
      <input
        type="text"
        id="title"
        name="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        name="description"
        rows={5}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      />

      <button type="button" id="getLocationBtn" onClick={requestLocation}>
        Get Location
      </button>
      <p id="locationText">{locationText}</p>

      <label htmlFor="photo">Take / Upload Photo</label>
      <input
        type="file"
        id="photo"
        name="photo"
        accept="image/*"
        capture="environment"
        onChange={(e) => {
          const files = (e.target as HTMLInputElement).files
          setPhotoFile(files && files[0] ? files[0] : null)
        }}
      />

      <button type="submit" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit Report'}
      </button>
    </form>
  )
}
