import type { TransactionStatus } from './types'

export const TRANSACTION_STATUS: Record<
  TransactionStatus,
  { label: string; tone: 'paid' | 'review' | 'danger' | 'neutral' | 'ink'; hint: string }
> = {
  announced: {
    label: 'Disuarakan',
    tone: 'paid',
    hint: 'Pembayaran diterima dan sudah diumumkan.',
  },
  linked: {
    label: 'QRIS cocok',
    tone: 'paid',
    hint: 'Cocok dengan QRIS dinamis yang sedang menunggu.',
  },
  review: {
    label: 'Perlu tinjau',
    tone: 'review',
    hint: 'Keyakinan rendah. Periksa sebelum diumumkan.',
  },
  ignored: {
    label: 'Diabaikan',
    tone: 'neutral',
    hint: 'Tidak diumumkan.',
  },
}

export function statusMeta(status: string) {
  return TRANSACTION_STATUS[status as TransactionStatus] ?? TRANSACTION_STATUS.ignored
}
