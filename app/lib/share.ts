import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

export function downloadDataUrl(dataUrl: string, filename: string): void {
  if (typeof document === 'undefined') return
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function downloadText(text: string, filename: string, type = 'application/json'): void {
  if (typeof document === 'undefined') return
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2_000)
}

export async function shareText(title: string, text: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Share.share({ title, text, dialogTitle: title })
      return
    } catch {
      // Fall through to clipboard.
    }
  }

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
  }
}

export async function shareImageDataUrl(dataUrl: string, filename: string): Promise<'share' | 'download' | 'failed'> {
  if (Capacitor.isNativePlatform()) {
    try {
      const base64 = dataUrl.split(',')[1] ?? ''
      const result = await Filesystem.writeFile({
        path: filename,
        data: base64,
        directory: Directory.Cache,
      })
      await Share.share({
        title: 'QRIS pembayaran',
        url: result.uri,
        dialogTitle: 'Bagikan QRIS',
      })
      return 'share'
    } catch {
      return 'failed'
    }
  }

  downloadDataUrl(dataUrl, filename)
  return 'download'
}

export async function shareTextFile(
  text: string,
  filename: string,
  mime = 'application/json'
): Promise<'share' | 'download' | 'failed'> {
  if (Capacitor.isNativePlatform()) {
    try {
      const result = await Filesystem.writeFile({
        path: filename,
        data: text,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      })
      await Share.share({
        title: filename,
        url: result.uri,
        dialogTitle: 'Bagikan berkas',
      })
      return 'share'
    } catch {
      return 'failed'
    }
  }

  downloadText(text, filename, mime)
  return 'download'
}
