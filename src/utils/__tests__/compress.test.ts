/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { compressImage } from '../compress'

class MockImage {
  width = 800
  height = 600
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  private _src = ''
  get src(): string {
    return this._src
  }
  set src(value: string) {
    this._src = value
    queueMicrotask(() => {
      if (this.onload) this.onload()
    })
  }
}

function makeStubFile(name = 'test.png', type = 'image/png'): File {
  const pngBytes = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
  ])
  return new File([pngBytes], name, { type })
}

describe('compressImage (utils/compress)', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', MockImage)

    const drawImageMock = vi.fn()
    const ctxStub = { drawImage: drawImageMock }
    HTMLCanvasElement.prototype.getContext = vi
      .fn()
      .mockReturnValue(ctxStub) as unknown as typeof HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.toDataURL = vi
      .fn()
      .mockReturnValue('data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA==')
  })

  it('returns a data URL starting with data:image/jpeg', async () => {
    const file = makeStubFile()
    const dataUrl = await compressImage(file)

    expect(dataUrl).toBeTypeOf('string')
    expect(dataUrl.startsWith('data:image/jpeg')).toBe(true)
  })

  it('uses JPEG mime + a quality argument when calling toDataURL', async () => {
    const toDataURLSpy = vi.spyOn(
      HTMLCanvasElement.prototype,
      'toDataURL'
    )
    await compressImage(makeStubFile())

    expect(toDataURLSpy).toHaveBeenCalledTimes(1)
    const [mime, quality] = toDataURLSpy.mock.calls[0]
    expect(mime).toBe('image/jpeg')
    expect(typeof quality).toBe('number')
  })

  it('draws the loaded image onto the 200px-wide canvas', async () => {
    const drawImageSpy = vi.fn()
    HTMLCanvasElement.prototype.getContext = vi
      .fn()
      .mockReturnValue({ drawImage: drawImageSpy }) as unknown as typeof HTMLCanvasElement.prototype.getContext

    await compressImage(makeStubFile('sample.png', 'image/png'))

    expect(drawImageSpy).toHaveBeenCalledTimes(1)
    const args = drawImageSpy.mock.calls[0]
    expect(args[1]).toBe(0)
    expect(args[2]).toBe(0)
    expect(args[3]).toBe(200)
    expect(args[4]).toBe(150)
  })
})
