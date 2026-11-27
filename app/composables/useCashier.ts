import { MonitorSmartphone, Moon, Sun } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { expireStaleCharges } from '~/lib/db/repo'
import { openNotificationSettings } from '~/lib/native'
import { formatNumber } from '~/lib/format'
import type { QrisCharge } from '~/lib/types'

/**
 * State and actions for the cashier page. Keeps the page itself a thin
 * composition of organisms instead of a 500-line component.
 */
export function useCashier() {
  const { settings, status, today, refreshStatus, refreshSummary } = useApp()
  const {
    primary,
    pendingCharges,
    refresh: refreshQris,
    createDynamicCharge,
    cancelCharge,
  } = useQris()
  const { transactions, refresh: refreshTransactions } = useTransactions()
  const { cycle } = useTheme()

  const digits = ref('')
  const feeType = ref<'none' | 'fixed' | 'percentage'>('none')
  const feeValue = ref(0)
  const feeOpen = ref(false)
  const creating = ref(false)
  const sheetOpen = ref(false)
  const activeCharge = ref<QrisCharge | null>(null)
  const now = ref(Date.now())

  const quickAmounts = [10_000, 15_000, 20_000, 25_000, 50_000, 100_000]

  const amount = computed(() => {
    const parsed = Number.parseInt(digits.value || '0', 10)
    return Number.isFinite(parsed) ? parsed : 0
  })

  const fee = computed(() => {
    if (feeType.value === 'none' || feeValue.value <= 0) return null
    return { type: feeType.value, value: feeValue.value }
  })

  const feeLabel = computed(() => {
    if (!fee.value) return 'Tanpa biaya'
    if (fee.value.type === 'fixed') return `+Rp${formatNumber(fee.value.value)}`
    return `+${fee.value.value}%`
  })

  const pending = computed(() => pendingCharges.value[0] ?? null)
  const recent = computed(() => transactions.value.slice(0, 6))
  const themeIcon = computed(() =>
    settings.value.theme === 'dark' ? Moon : settings.value.theme === 'light' ? Sun : MonitorSmartphone
  )

  const remaining = computed(() => {
    if (!activeCharge.value?.expiresAt) return null
    return Math.max(0, Math.floor((activeCharge.value.expiresAt - now.value) / 1000))
  })

  const remainingLabel = computed(() => {
    if (remaining.value == null) return 'Tanpa batas waktu'
    const minutes = Math.floor(remaining.value / 60)
    const seconds = remaining.value % 60
    return `Berlaku ${minutes}:${String(seconds).padStart(2, '0')}`
  })

  let tick: ReturnType<typeof setInterval> | null = null

  async function init() {
    await expireStaleCharges()
    await Promise.all([
      refreshQris(),
      refreshTransactions({ limit: 40 }),
      refreshStatus(),
      refreshSummary(),
    ])
    tick = setInterval(() => {
      now.value = Date.now()
      if (activeCharge.value?.expiresAt && activeCharge.value.expiresAt <= now.value) {
        sheetOpen.value = false
        activeCharge.value = null
        toast.message('QRIS kedaluwarsa', {
          description: 'Buat nominal baru untuk melanjutkan.',
        })
      }
    }, 1_000)
  }

  function dispose() {
    if (tick) clearInterval(tick)
    tick = null
  }

  function pushDigit(value: string) {
    if (digits.value.length >= 12) return
    if (digits.value === '' && (value === '000' || value === '0')) return
    digits.value += value
  }

  function backspace() {
    digits.value = digits.value.slice(0, -1)
  }

  function setAmount(value: number) {
    digits.value = String(value)
  }

  function clearAmount() {
    digits.value = ''
  }

  function setPresetFee(type: 'none' | 'fixed' | 'percentage', value = 0) {
    feeType.value = type
    feeValue.value = value
    feeOpen.value = false
  }

  async function createCharge() {
    if (amount.value < 1) {
      toast.error('Masukkan nominal dulu.')
      return
    }
    if (!primary.value) {
      toast.error('Belum ada QRIS utama.', {
        description: 'Tambahkan QRIS di Setelan → QRIS saya.',
        action: { label: 'Buka', onClick: () => navigateTo('/setelan/qris') },
      })
      return
    }

    creating.value = true
    try {
      await expireStaleCharges()
      const charge = await createDynamicCharge({ amount: amount.value, fee: fee.value })
      activeCharge.value = charge
      sheetOpen.value = true
      digits.value = ''
      toast.success('QRIS dinamis dibuat')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal membuat QRIS.')
    } finally {
      creating.value = false
    }
  }

  function openCharge(charge: QrisCharge) {
    activeCharge.value = charge
    sheetOpen.value = true
  }

  async function cancelActive() {
    if (!activeCharge.value) return
    await cancelCharge(activeCharge.value.id)
    sheetOpen.value = false
    activeCharge.value = null
    toast.message('QRIS dibatalkan')
  }

  async function openNotificationAccess() {
    const opened = await openNotificationSettings()
    if (!opened) {
      toast.message('Buka Setelan Android → Akses notifikasi', {
        description: 'Aktifkan SoundQR, lalu kembali ke aplikasi.',
      })
      return
    }
    setTimeout(() => void refreshStatus(), 1_200)
  }

  function showRemaining(charge: QrisCharge): string {
    if (!charge.expiresAt) return '—'
    const seconds = Math.max(0, Math.floor((charge.expiresAt - Date.now()) / 1_000))
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  }

  return {
    settings,
    status,
    today,
    primary,
    pendingCharges,
    pending,
    recent,
    digits,
    amount,
    feeType,
    feeValue,
    feeLabel,
    feeOpen,
    creating,
    sheetOpen,
    activeCharge,
    remainingLabel,
    themeIcon,
    quickAmounts,
    cycle,
    init,
    dispose,
    pushDigit,
    backspace,
    setAmount,
    clearAmount,
    setPresetFee,
    createCharge,
    openCharge,
    cancelActive,
    openNotificationAccess,
    refreshStatus,
    showRemaining,
  }
}
