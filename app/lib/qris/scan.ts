import jsQR from 'jsqr'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { isNative } from '../native'

const MAX_EDGE = 1600

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Gambar tidak bisa dibaca.'))
    image.src = src
  })
}

export async function decodeQrisImage(src: string): Promise<string | null> {
  const image = await loadImage(src)
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Kanvas tidak tersedia.')
  context.drawImage(image, 0, 0, width, height)

  const data = context.getImageData(0, 0, width, height)
  const result = jsQR(data.data, width, height, { inversionAttempts: 'attemptBoth' })
  return result?.data?.trim() || null
}

function pickWebFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.style.display = 'none'
    input.onchange = () => {
      const file = input.files?.[0] ?? null
      input.remove()
      resolve(file)
    }
    document.body.appendChild(input)
    input.click()
  })
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'))
    reader.readAsDataURL(file)
  })
}

export interface ScanResult {
  payload: string | null
  dataUrl: string | null
  error: string | null
}

export async function pickQrisImage(): Promise<ScanResult> {
  if (isNative()) {
    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
        quality: 92,
        promptLabelHeader: 'Ambil gambar QRIS',
        promptLabelPhoto: 'Dari galeri',
        promptLabelPicture: 'Kamera',
      })

      const dataUrl = photo.dataUrl ?? null
      if (!dataUrl) return { payload: null, dataUrl: null, error: 'Gambar kosong.' }
      const payload = await decodeQrisImage(dataUrl)
      return { payload, dataUrl, error: payload ? null : 'QR tidak terbaca. Coba foto lebih dekat.' }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Pemindaian dibatalkan.'
      return { payload: null, dataUrl: null, error: message === 'User cancelled photos app' ? null : message }
    }
  }

  const file = await pickWebFile()
  if (!file) return { payload: null, dataUrl: null, error: null }

  try {
    const dataUrl = await fileToDataUrl(file)
    const payload = await decodeQrisImage(dataUrl)
    return { payload, dataUrl, error: payload ? null : 'QR tidak terbaca di gambar ini.' }
  } catch (error) {
    return {
      payload: null,
      dataUrl: null,
      error: error instanceof Error ? error.message : 'Gagal membaca gambar.',
    }
  }
}
