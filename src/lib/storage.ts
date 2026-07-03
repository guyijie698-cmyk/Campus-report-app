const STORAGE_KEY = 'reports'

export interface ReportLocation {
  lat: number
  lng: number
}

export interface Report {
  id: number
  title: string
  description: string
  location: ReportLocation | null
  photoId: number | null
  createdAt: number
}

function safeParse(raw: string | null): Report[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as Report[]
  } catch {
    return []
  }
}

export function getReports(): Report[] {
  return safeParse(localStorage.getItem(STORAGE_KEY))
}

export function saveReports(reports: Report[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
}

export function addReport(report: Report): void {
  const reports = getReports()
  reports.push(report)
  saveReports(reports)
}

export function updateReport(
  id: number,
  patch: Partial<Pick<Report, 'title' | 'description'>>
): void {
  const reports = getReports()
  const idx = reports.findIndex((r) => r.id === id)
  if (idx === -1) return
  reports[idx] = { ...reports[idx], ...patch }
  saveReports(reports)
}

export function deleteReport(id: number): Report | undefined {
  const reports = getReports()
  const target = reports.find((r) => r.id === id)
  if (!target) return undefined
  const next = reports.filter((r) => r.id !== id)
  saveReports(next)
  return target
}
