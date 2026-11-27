import { toast } from 'vue-sonner'
import {
  clearTransactions,
  exportBackup,
  listTransactions,
  storageCounts,
} from '~/lib/db/repo'
import { resetDatabase } from '~/lib/db/database'
import { shareTextFile } from '~/lib/share'

export function useDataBackup() {
  const { refreshSummary } = useApp()
  const { drain } = useSpool()

  const counts = ref({ transactions: 0, qris: 0, sources: 0, charges: 0 })
  const loading = ref(false)
  const clearOpen = ref(false)
  const resetOpen = ref(false)
  const resetWord = ref('')
  const busy = ref(false)

  async function load() {
    loading.value = true
    try {
      counts.value = await storageCounts()
    } finally {
      loading.value = false
    }
  }

  async function init() {
    await load()
  }

  async function exportJson() {
    busy.value = true
    try {
      const text = await exportBackup()
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
      const result = await shareTextFile(text, `soundqr-backup-${stamp}.json`)
      if (result === 'download') toast.success('Cadangan diunduh')
      if (result === 'failed') toast.error('Gagal membagikan cadangan.')
    } finally {
      busy.value = false
    }
  }

  async function exportCsv() {
    busy.value = true
    try {
      const rows = await listTransactions({ limit: 500 })
      const header = ['waktu', 'sumber', 'paket', 'nominal', 'pengirim', 'status', 'keyakinan']
      const lines = [header.join(',')]
      for (const row of rows) {
        lines.push(
          [
            new Date(row.capturedAt).toISOString(),
            row.sourceLabel,
            row.sourcePackage,
            row.amount,
            row.sender ?? '',
            row.status,
            row.confidence,
          ]
            .map((value) => `"${String(value).replaceAll('"', '""')}"`)
            .join(',')
        )
      }
      const result = await shareTextFile(lines.join('\n'), 'soundqr-transaksi.csv', 'text/csv')
      if (result === 'download') toast.success('CSV diunduh')
      if (result === 'failed') toast.error('Gagal membagikan CSV.')
    } finally {
      busy.value = false
    }
  }

  async function confirmClear() {
    busy.value = true
    try {
      await clearTransactions()
      await load()
      await refreshSummary()
      clearOpen.value = false
      toast.success('Riwayat dibersihkan')
    } finally {
      busy.value = false
    }
  }

  async function confirmReset() {
    if (resetWord.value.trim().toUpperCase() !== 'HAPUS') {
      toast.error('Ketik HAPUS untuk konfirmasi.')
      return
    }

    busy.value = true
    try {
      await resetDatabase()
      await refreshSummary()
      resetOpen.value = false
      toast.success('Semua data dihapus')
      setTimeout(() => window.location.reload(), 500)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal mereset data.')
    } finally {
      busy.value = false
    }
  }

  async function syncSpool() {
    busy.value = true
    try {
      const stored = await drain()
      await load()
      toast.message(stored > 0 ? `${stored} notifikasi tersinkron` : 'Tidak ada event baru')
    } finally {
      busy.value = false
    }
  }

  return {
    counts,
    loading,
    clearOpen,
    resetOpen,
    resetWord,
    busy,
    init,
    exportJson,
    exportCsv,
    confirmClear,
    confirmReset,
    syncSpool,
  }
}
