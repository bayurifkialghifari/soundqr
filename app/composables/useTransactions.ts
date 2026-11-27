import {
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '~/lib/db/repo'
import type { Transaction, TransactionStatus } from '~/lib/types'

const transactions = ref<Transaction[]>([])
const loading = ref(false)
const filter = ref<'all' | 'review' | 'paid' | 'linked'>('all')

async function refresh(options: { limit?: number; status?: TransactionStatus; since?: number } = {}) {
  loading.value = true
  try {
    transactions.value = await listTransactions({
      limit: options.limit ?? 200,
      status: options.status,
      since: options.since,
    })
  } catch {
    // Keep last snapshot.
  } finally {
    loading.value = false
  }
}

async function setStatus(id: string, status: TransactionStatus): Promise<void> {
  const previous = transactions.value.find((item) => item.id === id)
  if (previous) previous.status = status

  try {
    await updateTransaction(id, { status })
    const { refreshSummary } = useApp()
    await refreshSummary()
  } catch {
    if (previous) previous.status = status
  }
}

async function remove(id: string): Promise<void> {
  transactions.value = transactions.value.filter((item) => item.id !== id)
  await deleteTransaction(id)
  const { refreshSummary } = useApp()
  await refreshSummary()
}

export function useTransactions() {
  return {
    transactions,
    loading,
    filter,
    refresh,
    setStatus,
    remove,
  }
}
