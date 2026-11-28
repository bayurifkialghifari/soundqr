import { toast } from 'vue-sonner'

export type PinMode = 'enable' | 'change' | 'disable'
export type PinStage = 'verify' | 'new' | 'confirm'

export function useSecuritySettings() {
  const { hasPin, ensureLoaded, verifyPin, setPin, removePin, lock } = useSecurity()

  const sheetOpen = ref(false)
  const mode = ref<PinMode>('enable')
  const stage = ref<PinStage>('new')
  const tempPin = ref('')
  const error = ref<string | null>(null)
  const busy = ref(false)
  const pinKey = ref(0)

  const stageTitle = computed(() => {
    if (stage.value === 'verify') return 'Masukkan PIN saat ini'
    if (stage.value === 'new') return 'Buat PIN 6 angka'
    return 'Ulangi PIN baru'
  })

  const stageHint = computed(() => {
    if (stage.value === 'verify') {
      return mode.value === 'disable' ? 'PIN diperlukan untuk mematikan kunci.' : 'Verifikasi sebelum mengganti PIN.'
    }
    if (stage.value === 'new') return 'PIN ini membuka aplikasi, termasuk layar kasir.'
    return 'Masukkan angka yang sama untuk konfirmasi.'
  })

  async function init() {
    await ensureLoaded()
  }

  function openFlow(nextMode: PinMode) {
    mode.value = nextMode
    stage.value = nextMode === 'enable' ? 'new' : 'verify'
    tempPin.value = ''
    error.value = null
    pinKey.value += 1
    sheetOpen.value = true
  }

  function resetStage(next: PinStage) {
    stage.value = next
    error.value = null
    pinKey.value += 1
  }

  async function onComplete(pin: string) {
    if (busy.value) return
    busy.value = true
    error.value = null

    try {
      if (stage.value === 'verify') {
        const result = await verifyPin(pin)
        if (!result.ok) {
          error.value = result.message ?? 'PIN salah.'
          if (result.waitMs) await new Promise((resolve) => setTimeout(resolve, 400))
          pinKey.value += 1
          return
        }

        if (mode.value === 'disable') {
          await removePin()
          sheetOpen.value = false
          toast.success('PIN dimatikan')
          return
        }

        resetStage('new')
        return
      }

      if (stage.value === 'new') {
        tempPin.value = pin
        resetStage('confirm')
        return
      }

      if (pin !== tempPin.value) {
        error.value = 'PIN tidak sama. Coba lagi.'
        tempPin.value = ''
        resetStage('new')
        return
      }

      await setPin(pin)
      sheetOpen.value = false
      toast.success(mode.value === 'change' ? 'PIN diperbarui' : 'PIN aktif')
    } finally {
      busy.value = false
    }
  }

  function lockNow() {
    lock()
    toast.message('Aplikasi dikunci')
    navigateTo('/kunci')
  }

  return {
    hasPin,
    sheetOpen,
    mode,
    stage,
    error,
    busy,
    pinKey,
    stageTitle,
    stageHint,
    init,
    openFlow,
    onComplete,
    lockNow,
  }
}
