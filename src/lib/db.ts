import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'CampusReportDB'
const DB_VERSION = 1
const STORE_PHOTOS = 'photos'

export interface PhotoRecord {
  id: number
  photo: string
}

let dbPromise: Promise<IDBPDatabase> | null = null

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
          db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' })
        }
      }
    })
  }
  return dbPromise
}

export async function savePhoto(id: number, photo: string): Promise<void> {
  const db = await getDb()
  const record: PhotoRecord = { id, photo }
  await db.put(STORE_PHOTOS, record)
}

export async function getPhoto(id: number): Promise<PhotoRecord | undefined> {
  const db = await getDb()
  return (await db.get(STORE_PHOTOS, id)) as PhotoRecord | undefined
}

export async function deletePhoto(id: number): Promise<void> {
  const db = await getDb()
  await db.delete(STORE_PHOTOS, id)
}
