import { useCallback, useEffect, useState } from 'react'
import {
  deleteReport as removeReport,
  getReports,
  updateReport,
  type Report
} from '../lib/storage'
import { deletePhoto, getPhoto } from '../lib/db'

export default function ReportList() {
  const [reports, setReports] = useState<Report[]>([])
  const [photoUrls, setPhotoUrls] = useState<Record<number, string>>({})

  const refresh = useCallback(() => {
    setReports(getReports())
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      const fetched: Record<number, string> = {}
      for (const r of reports) {
        if (r.photoId && !(r.photoId in photoUrls)) {
          const rec = await getPhoto(r.photoId)
          if (cancelled) return
          if (rec && rec.photo) {
            fetched[r.photoId] = rec.photo
          }
        }
      }
      if (!cancelled && Object.keys(fetched).length > 0) {
        setPhotoUrls((prev) => ({ ...prev, ...fetched }))
      }
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reports])

  const handleEdit = useCallback((id: number) => {
    const target = getReports().find((r) => r.id === id)
    if (!target) return
    const newTitle = window.prompt('Edit title:', target.title)
    const newDescription = window.prompt('Edit description:', target.description)
    if (newTitle === null || newDescription === null) return
    updateReport(id, { title: newTitle, description: newDescription })
    setReports(getReports())
  }, [])

  const handleDelete = useCallback(
    async (id: number) => {
      const removed = removeReport(id)
      if (removed && removed.photoId) {
        try {
          await deletePhoto(removed.photoId)
        } catch (err) {
          console.error('Failed to delete photo from IndexedDB:', err)
        }
        setPhotoUrls((prev) => {
          const next = { ...prev }
          delete next[removed.photoId!]
          return next
        })
      }
      setReports(getReports())
    },
    []
  )

  if (reports.length === 0) {
    return <p>No reports yet</p>
  }

  return (
    <div id="reportsList">
      {reports.map((report) => {
        const photoSrc = report.photoId
          ? photoUrls[report.photoId]
          : undefined
        return (
          <div className="report-card" key={report.id}>
            <h3>{report.title}</h3>
            <p>{report.description}</p>
            <div id={`photo-${report.id}`}>
              {photoSrc ? (
                <img src={photoSrc} width={200} alt="" />
              ) : null}
            </div>
            <p>
              {report.location
                ? `Latitude: ${report.location.lat}, Longitude: ${report.location.lng}`
                : 'No location'}
            </p>
            <p>{new Date(report.createdAt).toLocaleString()}</p>
            <button type="button" onClick={() => handleEdit(report.id)}>
              Edit
            </button>
            <button type="button" onClick={() => handleDelete(report.id)}>
              Delete
            </button>
            <hr />
          </div>
        )
      })}
    </div>
  )
}
