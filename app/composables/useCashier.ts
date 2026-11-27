import { MonitorSmartphone, Moon, Sun } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { expireStaleCharges } from '~/lib/db/repo'
import { formatNumber } from '~/lib/format'
import { openNotificationSettings } from '~/lib/native'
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
  } = useQris()
  const { transactions, refresh: refreshTransactions } = useTransactions()
  const { cycle } = useTheme()

  const digits = ref('')
  const feeType = ref<'none' | 'fixed' | 'percentage'>('none')
  const feeValue = ref(0)
  const feeOpen = ref(false)
  const creating = ref(false)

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

  const recent = computed(() => transactions.value.slice(0, 6))
  const themeIcon = computed(() =>
    settings.value.theme === 'dark' ? Moon : settings.value.theme === 'light' ? Sun : MonitorSmartphone
  )

  async function init() {
    await expireStaleCharges()
    await Promise.all([
      refreshQris(),
      refreshTransactions({ limit: 40 }),
      refreshStatus(),
      refreshSummary(),
    ])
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
      digits.value = ''
      await navigateTo(`/qr/${charge.id}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal membuat QRIS.')
    } finally {
      creating.value = false
    }
  }

  function openCharge(charge: QrisCharge) {
    void navigateTo(`/qr/${charge.id}`)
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

  return {
    settings,
    status,
    today,
    primary,
    pendingCharges,
    recent,
    digits,
    amount,
    feeType,
    feeValue,
    feeLabel,
    feeOpen,
    creating,
    themeIcon,
    quickAmounts,
    cycle,
    init,
    pushDigit,
    backspace,
    setAmount,
    clearAmount,
    setPresetFee,
    createCharge,
    openCharge,
    openNotificationAccess,
    refreshStatus,
  }
}
