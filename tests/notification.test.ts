import { describe, expect, it } from 'vitest'
import fixtures from '../shared/fixtures/notifications.json'
import { parseAmountValue, pickAmount } from '../app/lib/notif/amount'
import { parseNotification } from '../app/lib/notif/parser'

describe('amount parser', () => {
  const cases: Array<[string, number]> = [
    ['Rp50.000', 50_000],
    ['Rp 1.250.000,00', 1_250_000],
    ['IDR 50,000', 50_000],
    ['50rb', 50_000],
    ['1,2jt', 1_200_000],
    ['2.500.000', 2_500_000],
    ['Pembayaran sebesar Rp5.001 diterima', 5_001],
    ['Dana masuk Rp 10.500 via QRIS', 10_500],
    ['QRIS Rp 5.001 dari John Doe BERHASIL', 5_001],
  ]

  it.each(cases)('membaca %s', (input, expected) => {
    expect(pickAmount(input)?.value).toBe(expected)
  })

  it('membaca nilai mentah', () => {
    expect(parseAmountValue('75.000')).toBe(75_000)
    expect(parseAmountValue('1.5', 'jt')).toBe(1_500_000)
  })
})

describe('notification parser fixtures', () => {
  for (const item of fixtures.cases) {
    it(item.id, () => {
      const parsed = parseNotification({
        package: item.package,
        templateId: item.templateId,
        title: item.title,
        text: item.text,
        bigText: 'bigText' in item ? item.bigText : undefined,
      })

      expect(parsed.matched).toBe(item.expect.matched)

      if (item.expect.matched) {
        expect(parsed.amount).toBe(item.expect.amount)
        if ('sender' in item.expect) {
          expect(parsed.sender ?? null).toBe(item.expect.sender)
        }
        if ('minConfidence' in item.expect) {
          expect(parsed.confidence).toBeGreaterThanOrEqual(item.expect.minConfidence)
        }
      }
    })
  }
})
