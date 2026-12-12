import { afterEach, describe, expect, it, vi } from 'vitest'
import { readExif, stripMetadata } from './exif'

vi.mock('exifr', () => ({
  parse: vi.fn(),
}))

import { parse } from 'exifr'

function jpegFile(): File {
  return new File([new Uint8Array([0xff, 0xd8, 0xff])], 'photo.jpg', { type: 'image/jpeg' })
}

describe('readExif', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns the parsed metadata', async () => {
    vi.mocked(parse).mockResolvedValue({ Make: 'Acme', Model: 'X1' })

    await expect(readExif(jpegFile())).resolves.toEqual({ Make: 'Acme', Model: 'X1' })
  })

  it('returns null when there is no metadata', async () => {
    vi.mocked(parse).mockResolvedValue(undefined)

    await expect(readExif(jpegFile())).resolves.toBeNull()
  })
})

describe('stripMetadata', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('re-encodes the image into the same mime type via canvas, dropping metadata', async () => {
    const close = vi.fn()
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(() => Promise.resolve({ width: 10, height: 8, close })),
    )
    const drawImage = vi.fn()
    const strippedBlob = new Blob(['clean'], { type: 'image/jpeg' })
    const toBlob = vi.fn((callback: (blob: Blob | null) => void) => callback(strippedBlob))
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      (() => ({ drawImage })) as never,
    )
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(toBlob as never)

    const blob = await stripMetadata(jpegFile())

    expect(drawImage).toHaveBeenCalled()
    expect(close).toHaveBeenCalled()
    expect(blob).toBe(strippedBlob)
  })
})
