/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest'

let nextId = Date.now()

function freshId(): number {
  nextId += 1
  return nextId
}

describe('lib/db (CampusReportDB / photos store)', () => {
  it('savePhoto then getPhoto round-trips the original data URL', async () => {
    const { savePhoto, getPhoto } = await import('../db')
    const id = freshId()
    const dataURL =
      'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA=='

    await savePhoto(id, dataURL)

    const record = await getPhoto(id)
    expect(record).toBeDefined()
    expect(record?.id).toBe(id)
    expect(record?.photo).toBe(dataURL)
  })

  it('getPhoto returns undefined for an id that was never saved', async () => {
    const { getPhoto } = await import('../db')
    expect(await getPhoto(freshId())).toBeUndefined()
  })

  it('deletePhoto removes the record so getPhoto returns undefined', async () => {
    const { savePhoto, getPhoto, deletePhoto } = await import('../db')
    const id = freshId()
    const dataURL =
      'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA=='

    await savePhoto(id, dataURL)
    expect((await getPhoto(id))?.photo).toBe(dataURL)

    await deletePhoto(id)
    expect(await getPhoto(id)).toBeUndefined()
  })

  it('savePhoto overwrites an existing record with the same id', async () => {
    const { savePhoto, getPhoto } = await import('../db')
    const id = freshId()
    const v1 = 'data:image/jpeg;base64,AAA'
    const v2 = 'data:image/jpeg;base64,BBB'

    await savePhoto(id, v1)
    await savePhoto(id, v2)

    const record = await getPhoto(id)
    expect(record?.photo).toBe(v2)
  })
})
