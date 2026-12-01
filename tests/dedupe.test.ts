import { describe, expect, it } from 'vitest'
import { eventHash } from '../app/lib/notif/hash'

describe('eventHash', () => {
  const pkg = 'id.dana'
  const amount = 1000
  const text = 'Pembayaran QRIS Rp1.000 diterima'

  it('keeps two notifications with the same nominal apart', () => {
    const first = eventHash(pkg, amount, text, '0|id.dana|1001', 1_700_000_000_000)
    const second = eventHash(pkg, amount, text, '0|id.dana|1002', 1_700_000_005_000)

    expect(second).not.toBe(first)
  })

  it('returns one identity when the same notification is replayed', () => {
    const first = eventHash(pkg, amount, text, '0|id.dana|1001', 1_700_000_000_000)
    const replay = eventHash(pkg, amount, text, '0|id.dana|1001', 1_700_000_000_400)

    expect(replay).toBe(first)
  })

  it('treats an updated notification as a new payment', () => {
    const first = eventHash(pkg, amount, text, '0|id.dana|1001', 1_700_000_000_000)
    const update = eventHash(pkg, amount, text, '0|id.dana|1001', 1_700_000_090_000)

    expect(update).not.toBe(first)
  })

  it('still separates different amounts, packages, and texts', () => {
    const base = eventHash(pkg, amount, text, 'key', 1_700_000_000_000)

    expect(eventHash(pkg, 2000, text, 'key', 1_700_000_000_000)).not.toBe(base)
    expect(eventHash('com.gojek.gopay', amount, text, 'key', 1_700_000_000_000)).not.toBe(base)
    expect(eventHash(pkg, amount, 'Transfer Rp1.000 diterima', 'key', 1_700_000_000_000)).not.toBe(base)
  })
})
