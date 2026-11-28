import { toast } from 'vue-sonner'
import { parseQris } from '~/lib/qris/parse'
import { pickQrisImage } from '~/lib/qris/scan'
import { openNotificationSettings } from '~/lib/native'

export function useOnboarding() {
  const route = useRoute()
  const { status, refreshStatus, completeOnboarding } = useApp()
  const { show: showBatterySheet } = useBatteryAccess()
  const { addFromPayload, refresh, profiles } = useQris()
  const { ensureLoaded } = useSecurity()

  const step = ref(0)
  const busy = ref(false)
  const accessRequested = ref(false)
  const payload = ref('')
  const label = ref('')
  const merchantName = ref('')
  const merchantCity = ref('')
  const scanError = ref<string | null>(null)
  const fromSettings = computed(() => route.query.from === 'settings')

  const parsed = computed(() =>
    payload.value.trim().length > 20 ? parseQris(payload.value) : null
  )
  const valid = computed(() => Boolean(parsed.value?.valid))

  // Penerbit sering memotong nama (25 karakter) dan kota (15 karakter) di QRIS.
  // Isian ini hanya untuk tampilan aplikasi; payload QR tetap apa adanya.
  watch(parsed, (value) => {
    if (!value) return
    merchantName.value = value.merchantName
    merchantCity.value = value.merchantCity
  })

  const steps = [
    { title: 'Selamat datang', hint: 'Offline & privat' },
    { title: 'Akses notifikasi', hint: 'Sumber pembayaran' },
    { title: 'QRIS merchant', hint: 'Siap menerima' },
  ]

  async function init() {
    await Promise.all([refresh(), ensureLoaded()])
    await refreshStatus()
  }

  async function uploadImage() {
    scanError.value = null
    const result = await pickQrisImage()
    if (result.error) {
      scanError.value = result.error
      return
    }
    if (result.payload) {
      payload.value = result.payload
      toast.success('QRIS terbaca dari gambar')
    }
  }

  async function finish() {
    busy.value = true
    try {
      if (valid.value && payload.value.trim()) {
        await addFromPayload(payload.value, {
          label: label.value || undefined,
          merchantName: merchantName.value || undefined,
          merchantCity: merchantCity.value || undefined,
          source: 'upload',
        })
      }
      await completeOnboarding()
      await navigateTo(fromSettings.value ? '/setelan' : '/kasir', { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'QRIS gagal disimpan.')
    } finally {
      busy.value = false
    }
  }

  async function next() {
    if (step.value < 2) {
      step.value += 1
      if (step.value === 1) await refreshStatus()
      return
    }
    await finish()
  }

  function back() {
    if (step.value > 0) step.value -= 1
  }

  async function skipAll() {
    await completeOnboarding()
    await navigateTo(fromSettings.value ? '/setelan' : '/kasir', { replace: true })
  }

  async function openAccess() {
    accessRequested.value = true
    await openNotificationSettings()
  }

  async function checkAccess() {
    await refreshStatus()
    toast.message(
      status.value.listenerEnabled
        ? 'Akses notifikasi sudah aktif.'
        : 'Akses notifikasi belum aktif. Pilih SoundQR di daftar akses notifikasi.'
    )
  }

  async function battery() {
    showBatterySheet()
  }

  return {
    status,
    step,
    busy,
    accessRequested,
    fromSettings,
    payload,
    label,
    merchantName,
    merchantCity,
    scanError,
    parsed,
    valid,
    steps,
    profiles,
    refreshStatus,
    init,
    uploadImage,
    next,
    back,
    skipAll,
    openAccess,
    checkAccess,
    battery,
  }
}
