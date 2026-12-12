import { parse } from 'exifr'

export async function readExif(file: File): Promise<Record<string, unknown> | null> {
  const data = await parse(file)
  return data ?? null
}

export async function stripMetadata(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D non disponible')

  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()

  const mimeType = file.type || 'image/png'
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Encodage échoué'))),
      mimeType,
    )
  })
}
