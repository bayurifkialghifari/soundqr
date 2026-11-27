import { toast } from 'vue-sonner'
import QrCanvas from '~/components/molecules/QrCanvas.vue'
import { getCharge } from '~/lib/db/repo'
import { isAndroid, SoundQrNative } from '~/lib/native'
import { parseQris } from '~/lib/qris/parse'
import { shareImageDataUrl } from '~/lib/share'
import type { QrisCharge } from '~/lib/types'

export function useQrScreen() {
  const route = useRoute()
  const charge = ref<QrisCharge | null>(null)
  const loading = ref(true)
  const now = ref(Date.now())
  const qrCanvas = ref<InstanceType<typeof QrCanvas> | null>(null)

  let tick: ReturnType<typeof setInterval> | null = null

  const parsed = computed(() => (charge.value ? parseQris(charge.value.payloadDynamic) : null))

  const remaining = computed(() => {
    if (!charge.value?.expiresAt) return null
    return Math.max(0, Math.floor((charge.value.expiresAt - now.value) / 1000))
  })

  const remainingLabel = computed(() => {
    if (remaining.value == null) return 'Tanpa batas waktu'
    if (remaining.value === 0) return 'Kedaluwarsa'
    const minutes = Math.floor(remaining.value / 60)
    const seconds = remaining.value % 60
    return `${minutes}:${String(seconds).padStart(2, '0')} tersisa`
  })

  const expired = computed(() => remaining.value === 0)

  async function init() {
    const id = String(route.params.id ?? '')
    charge.value = await getCharge(id)
    loading.value = false
    tick = setInterval(() => (now.value = Date.now()), 1000)

    if (!isAndroid()) return
    try {
      const { KeepAwake } = await import('@capacitor-community/keep-awake')
      await KeepAwake.keepAwake()
    } catch {
      // Keep-awake is optional.
    }
    try {
      await SoundQrNative.setBrightness({ value: 1 })
    } catch {
      // Brightness override is optional.
    }
  }

  function dispose() {
    if (tick) clearInterval(tick)
    tick = null
    void (async () => {
      if (!isAndroid()) return
      try {
        const { KeepAwake } = await import('@capacitor-community/keep-awake')
        await KeepAwake.allowSleep()
      } catch {
        // Ignore.
      }
      try {
        await SoundQrNative.setBrightness({ value: -1 })
      } catch {
        // Ignore.
      }
    })()
  }

  async function shareQr() {
    const dataUrl = qrCanvas.value?.toDataUrl()
    if (!dataUrl) return
    const result = await shareImageDataUrl(dataUrl, `qris-${charge.value?.amount ?? 0}.png`)
    if (result === 'download') toast.success('Gambar QR diunduh')
    if (result === 'failed') toast.error('Gagal membagikan QR.')
  }

  async function copyPayload() {
    if (!charge.value) return
    try {
      await navigator.clipboard.writeText(charge.value.payloadDynamic)
      toast.success('Kode QRIS disalin')
    } catch {
      toast.error('Gagal menyalin.')
    }
  }

  return {
    charge,
    loading,
    qrCanvas,
    parsed,
    remainingLabel,
    expired,
    init,
    dispose,
    shareQr,
    copyPayload,
  }
}
