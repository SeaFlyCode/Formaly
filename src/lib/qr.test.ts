import { afterEach, describe, expect, it, vi } from 'vitest'
import { decodeQrFromImage, generateQrPngBlob } from './qr'

vi.mock('qrcode', () => ({
  toDataURL: vi.fn(() => Promise.resolve('data:image/png;base64,AAAA')),
}))
vi.mock('jsqr', () => ({ default: vi.fn() }))

import { toDataURL } from 'qrcode'
import jsQR from 'jsqr'

describe('generateQrPngBlob', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('resolves the data URL from qrcode into a PNG blob', async () => {
    const pngBlob = new Blob(['x'], { type: 'image/png' })
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ blob: () => Promise.resolve(pngBlob) })),
    )

    const blob = await generateQrPngBlob('hello')

    expect(toDataURL).toHaveBeenCalledWith('hello', expect.objectContaining({ width: 512 }))
    expect(blob).toBe(pngBlob)
  })
})

function mockImage() {
  class MockImage {
    onload: (() => void) | null = null
    onerror: (() => void) | null = null
    naturalWidth = 200
    naturalHeight = 200
    set src(_value: string) {
      queueMicrotask(() => this.onload?.())
    }
  }
  vi.stubGlobal('Image', MockImage)
}

function mockCanvas(imageData: { data: Uint8ClampedArray; width: number; height: number }) {
  const getContext = vi.fn(() => ({ drawImage: vi.fn(), getImageData: vi.fn(() => imageData) }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(getContext as never)
}

describe('decodeQrFromImage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('returns the decoded text when a QR code is found', async () => {
    mockImage()
    const imageData = { data: new Uint8ClampedArray(4), width: 200, height: 200 }
    mockCanvas(imageData)
    vi.mocked(jsQR).mockReturnValue({ data: 'decoded text' } as ReturnType<typeof jsQR>)

    await expect(decodeQrFromImage('blob:mock')).resolves.toBe('decoded text')
  })

  it('returns null when no QR code is found', async () => {
    mockImage()
    const imageData = { data: new Uint8ClampedArray(4), width: 200, height: 200 }
    mockCanvas(imageData)
    vi.mocked(jsQR).mockReturnValue(null)

    await expect(decodeQrFromImage('blob:mock')).resolves.toBeNull()
  })
})
