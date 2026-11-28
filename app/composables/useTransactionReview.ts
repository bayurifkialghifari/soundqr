import { toast } from 'vue-sonner'
import { formatDayLabel, sameDay } from '~/lib/format'
import { buildSpeechText } from '~/lib/tts/terbilang'
import { statusMeta } from '~/lib/status'
import type { Transaction, TransactionStatus } from '~/lib/types'

export type TransactionFilter = 'all' | 'review' | 'paid'

export const TRANSACTION_FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'review', label: 'Tinjau' },
  { id: 'paid', label: 'Lunas' },
] as const

export function useTransactionReview() {
  const { settings, reviewCount, refreshSummary } = useApp()
  const { transactions, loading, filter, refresh, setStatus, remove } = useTransactions()
  const { speakText } = useTts()

  const selected = ref<Transaction | null>(null)
  const detailOpen = ref(false)
  const confirmDelete = ref(false)
  const busy = ref(false)

  const filtered = computed(() => {
    if (filter.value === 'all') return transactions.value
    if (filter.value === 'review') return transactions.value.filter((item) => item.status === 'review')
    return transactions.value.filter(
      (item) => item.status === 'announced' || item.status === 'linked'
    )
  })

  const groups = computed(() => {
    const map = new Map<string, Transaction[]>()
    for (const item of filtered.value) {
      const key = formatDayLabel(item.capturedAt)
      const bucket = map.get(key) ?? []
      bucket.push(item)
      map.set(key, bucket)
    }
    return [...map.entries()].map(([label, items]) => ({ label, items }))
  })

  const todayItems = computed(() =>
    transactions.value.filter((item) => sameDay(new Date(item.capturedAt), new Date()))
  )
  const todayTotal = computed(() =>
    todayItems.value.reduce((sum, item) => sum + item.amount, 0)
  )
  const todayCount = computed(() => todayItems.value.length)

  const meta = computed(() => (selected.value ? statusMeta(selected.value.status) : null))

  async function init() {
    await refresh()
  }

  function openDetail(item: Transaction) {
    selected.value = item
    confirmDelete.value = false
    detailOpen.value = true
  }

  async function updateSelected(status: TransactionStatus) {
    if (!selected.value) return
    busy.value = true
    try {
      await setStatus(selected.value.id, status)
      selected.value = { ...selected.value, status }
      await refresh()
      toast.success('Status diperbarui')
    } finally {
      busy.value = false
    }
  }

  async function replay() {
    if (!selected.value) return
    const text =
      selected.value.ttsText ??
      buildSpeechText(settings.value.tts.template, {
        amount: selected.value.amount,
        source: selected.value.sourceLabel,
        sender: selected.value.sender,
        withRupiah: settings.value.tts.withRupiah,
      })
    await speakText(text)
  }

  async function deleteSelected() {
    if (!selected.value) return
    if (!confirmDelete.value) {
      confirmDelete.value = true
      return
    }

    busy.value = true
    try {
      await remove(selected.value.id)
      detailOpen.value = false
      selected.value = null
      await refreshSummary()
      toast.success('Transaksi dihapus')
    } finally {
      busy.value = false
    }
  }

  async function copyRaw() {
    if (!selected.value) return
    try {
      await navigator.clipboard.writeText(selected.value.rawText)
      toast.success('Teks notifikasi disalin')
    } catch {
      toast.error('Gagal menyalin.')
    }
  }

  async function refreshAll() {
    await refresh()
    await refreshSummary()
  }

  return {
    filters: TRANSACTION_FILTERS,
    reviewCount,
    loading,
    filter,
    selected,
    detailOpen,
    confirmDelete,
    busy,
    groups,
    todayTotal,
    todayCount,
    meta,
    init,
    openDetail,
    updateSelected,
    replay,
    deleteSelected,
    copyRaw,
    refreshAll,
  }
}
