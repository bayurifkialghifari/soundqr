import { toast } from 'vue-sonner'
import QrCanvas from '~/components/molecules/QrCanvas.vue'
import { getCharge, getQris } from '~/lib/db/repo'
import { isAndroid, SoundQrNative } from '~/lib/native'
import { parseQris } from '~/lib/qris/parse'
import { downloadDataUrl, shareImageDataUrl } from '~/lib/share'
import type { QrisCharge, QrisProfile } from '~/lib/types'

/**
 * One screen for both QRIS modes: a saved static merchant code and a dynamic
 * charge with a nominal. The route id is a charge id or a profile id.
 */
export function useQrScreen() {
  const route = useRoute()
  const charge = ref<QrisCharge | null>(null)
  const profile = ref<QrisProfile | null>(null)
  const loading = ref(true)
  const now = ref(Date.now())
  const qrCanvas = ref<InstanceType<typeof QrCanvas> | null>(null)

  const { createDynamicCharge, cancelCharge } = useQris()

  let tick: ReturnType<typeof setInterval> | null = null

  const mode = computed<'static' | 'dynamic'>(() => (charge.value ? 'dynamic' : 'static'))
  const payload = computed(() => charge.value?.payloadDynamic ?? profile.value?.payloadStatic ?? '')
  const parsed = computed(() => (payload.value ? parseQris(payload.value) : null))
  const merchantName = computed(
    () => profile.value?.label || parsed.value?.merchantName || 'QRIS merchant'
  )
  const merchantCity = computed(() => profile.value?.merchantCity || parsed.value?.merchantCity || '')
  const nmid = computed(() => profile.value?.nmid || parsed.value?.nmid || '')

  const remainingSeconds = computed(() => {
    if (!charge.value?.expiresAt) return null
    return Math.max(0, Math.floor((charge.value.expiresAt - now.value) / 1000))
  })

  const remainingLabel = computed(() => {
    if (remainingSeconds.value == null) return 'Berlaku selama QRIS aktif'
    if (remainingSeconds.value === 0) return 'Kedaluwarsa'
    const minutes = Math.floor(remainingSeconds.value / 60)
    const seconds = remainingSeconds.value % 60
    return `Berlaku ${minutes}:${String(seconds).padStart(2, '0')}`
  })

  const expired = computed(() => remainingSeconds.value === 0)

  const remainingClock = computed(() => {
    if (remainingSeconds.value == null) return '∞'
    const minutes = Math.floor(remainingSeconds.value / 60)
    const seconds = remainingSeconds.value % 60
    return `${minutes}:${String(seconds).padStart(2, '0')}`
  })

  async function init() {
    const id = String(route.params.id ?? '')
    charge.value = await getCharge(id)
    if (charge.value) {
      if (charge.value.qrisId) profile.value = await getQris(charge.value.qrisId)
    } else {
      profile.value = await getQris(id)
    }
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

  function switchTo(target: 'static' | 'dynamic') {
    if (target === mode.value) return
    if (target === 'static') {
      if (charge.value?.qrisId) void navigateTo(`/qr/${charge.value.qrisId}`)
      else void navigateTo('/setelan/qris')
      return
    }
    void navigateTo('/kasir')
  }

  async function renew() {
    if (!charge.value) return
    const fee =
      charge.value.feeType !== 'none' && charge.value.feeValue > 0
        ? { type: charge.value.feeType, value: charge.value.feeValue }
        : null
    try {
      const next = await createDynamicCharge({
        amount: charge.value.amount,
        fee,
        qrisId: charge.value.qrisId,
      })
      await navigateTo(`/qr/${next.id}`, { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal memperbarui QR.')
    }
  }

  function fileName(): string {
    return charge.value ? `qris-${charge.value.amount}.png` : 'qris-statis.png'
  }

  async function saveQr() {
    const dataUrl = qrCanvas.value?.toDataUrl()
    if (!dataUrl) return

    if (isAndroid()) {
      try {
        const { Directory, Filesystem } = await import('@capacitor/filesystem')
        const base64 = dataUrl.split(',')[1] ?? ''
        await Filesystem.writeFile({
          path: fileName(),
          data: base64,
          directory: Directory.Documents,
        })
        toast.success('QR disimpan di Dokumen')
      } catch {
        toast.error('Gagal menyimpan QR.')
      }
      return
    }

    downloadDataUrl(dataUrl, fileName())
    toast.success('Gambar QR diunduh')
  }

  async function shareQr() {
    const dataUrl = qrCanvas.value?.toDataUrl()
    if (!dataUrl) return
    const result = await shareImageDataUrl(dataUrl, fileName())
    if (result === 'download') toast.success('Gambar QR diunduh')
    if (result === 'failed') toast.error('Gagal membagikan QR.')
  }

  async function copyPayload() {
    if (!payload.value) return
    try {
      await navigator.clipboard.writeText(payload.value)
      toast.success('Kode QRIS disalin')
    } catch {
      toast.error('Gagal menyalin.')
    }
  }

  async function cancel() {
    if (!charge.value) return
    try {
      await cancelCharge(charge.value.id)
      toast.message('QRIS dibatalkan')
      await navigateTo('/kasir', { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal membatalkan QRIS.')
    }
  }

  return {
    charge,
    profile,
    loading,
    qrCanvas,
    mode,
    payload,
    parsed,
    merchantName,
    merchantCity,
    nmid,
    remainingSeconds,
    remainingLabel,
    remainingClock,
    expired,
    init,
    dispose,
    switchTo,
    renew,
    saveQr,
    shareQr,
    copyPayload,
    cancel,
  }
}
