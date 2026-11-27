import { toast } from 'vue-sonner'
import { parseQris } from '~/lib/qris/parse'
import { pickQrisImage } from '~/lib/qris/scan'
import { openNotificationSettings, requestBatteryExemption } from '~/lib/native'

export function useOnboarding() {
  const { status, refreshStatus, completeOnboarding } = useApp()
  const { addFromPayload, refresh, profiles, quickDemo } = useQris()
  const { ensureLoaded } = useSecurity()

  const step = ref(0)
  const busy = ref(false)
  const payload = ref('')
  const label = ref('')
  const scanError = ref<string | null>(null)
  const showPaste = ref(false)

  const parsed = computed(() =>
    payload.value.trim().length > 20 ? parseQris(payload.value) : null
  )
  const valid = computed(() => Boolean(parsed.value?.valid))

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

  async function useDemo() {
    busy.value = true
    try {
      await quickDemo()
      await refresh()
      toast.success('QRIS demo siap dipakai')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal menambah QRIS demo.')
    } finally {
      busy.value = false
    }
  }

  async function finish() {
    busy.value = true
    try {
      if (valid.value && payload.value.trim()) {
        await addFromPayload(payload.value, { label: label.value || undefined, source: 'upload' })
      }
      await completeOnboarding()
      await navigateTo('/kasir', { replace: true })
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

  async function skipAll() {
    await completeOnboarding()
    await navigateTo('/kasir', { replace: true })
  }

  async function openAccess() {
    await openNotificationSettings()
  }

  async function battery() {
    await requestBatteryExemption()
  }

  return {
    status,
    step,
    busy,
    payload,
    label,
    scanError,
    showPaste,
    parsed,
    valid,
    steps,
    profiles,
    refreshStatus,
    init,
    uploadImage,
    useDemo,
    next,
    skipAll,
    openAccess,
    battery,
  }
}
