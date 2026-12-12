import { toDataURL } from 'qrcode'
import jsQR from 'jsqr'

export async function generateQrPngBlob(text: string): Promise<Blob> {
  const dataUrl = await toDataURL(text, { width: 512, margin: 2 })
  const response = await fetch(dataUrl)
  return response.blob()
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Chargement de l'image échoué"))
    image.src = src
  })
}

export async function decodeQrFromImage(imageUrl: string): Promise<string | null> {
  const image = await loadImage(imageUrl)
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D non disponible')

  ctx.drawImage(image, 0, 0)
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const result = jsQR(imageData.data, imageData.width, imageData.height)
  return result ? result.data : null
}
