import { describe, expect, it } from 'vitest'
import { convertQris } from '../app/lib/qris/convert'
import { crc16 } from '../app/lib/qris/crc16'
import { buildDemoQris, parseQris, validateQris } from '../app/lib/qris/parse'
import { buildTlv } from '../app/lib/qris/tlv'

describe('QRIS TLV', () => {
  it('membangun QRIS demo yang valid', () => {
    const payload = buildDemoQris()
    const parsed = parseQris(payload)

    expect(validateQris(payload).valid).toBe(true)
    expect(parsed.merchantName).toBe('WARUNG KOPI DEMO')
    expect(parsed.merchantCity).toBe('JAKARTA')
    expect(parsed.nmid).toBe('ID1020083920194')
    expect(parsed.method).toBe('static')
    expect(parsed.amount).toBeNull()
  })

  it('menghitung CRC16 yang sama dengan payload', () => {
    const payload = buildDemoQris()
    const crc = payload.slice(-4)
    expect(crc16(payload.slice(0, -4))).toBe(crc)
  })

  it('menolak payload yang diubah', () => {
    const payload = buildDemoQris()
    const tampered = `${payload.slice(0, 20)}X${payload.slice(21)}`
    expect(validateQris(tampered).valid).toBe(false)
  })

  it('tidak memotong nama merchant dan kota yang panjang', () => {
    const name = 'Karuhun Developer, Komputer'
    const city = 'Kab. Bandung Barat'
    const body = buildTlv([
      { tag: '00', value: '01' },
      { tag: '01', value: '11' },
      { tag: '52', value: '5812' },
      { tag: '53', value: '360' },
      { tag: '58', value: 'ID' },
      { tag: '59', value: name },
      { tag: '60', value: city },
    ])
    const payload = `${body}6304${crc16(`${body}6304`)}`
    const parsed = parseQris(payload)

    expect(parsed.valid).toBe(true)
    expect(parsed.merchantName).toBe(name)
    expect(parsed.merchantCity).toBe(city)
  })

  it('mengubah QRIS statis menjadi dinamis', () => {
    const result = convertQris(buildDemoQris(), { amount: 50_000 })
    const parsed = parseQris(result.payload)

    expect(parsed.valid).toBe(true)
    expect(parsed.method).toBe('dynamic')
    expect(parsed.amount).toBe(50_000)
    expect(result.payload.slice(-4)).toBe(result.crc)
  })

  it('mendukung biaya tetap dan persentase', () => {
    const fixed = convertQris(buildDemoQris(), {
      amount: 50_000,
      fee: { type: 'fixed', value: 1_000 },
    })
    expect(parseQris(fixed.payload).valid).toBe(true)
    expect(fixed.payload).toContain('55020256')

    const percentage = convertQris(buildDemoQris(), {
      amount: 100_000,
      fee: { type: 'percentage', value: 2.5 },
    })
    expect(parseQris(percentage.payload).valid).toBe(true)
    expect(percentage.payload).toContain('550203')
    expect(percentage.payload).toContain('57032.5')
  })

  it('menolak nominal nol', () => {
    expect(() => convertQris(buildDemoQris(), { amount: 0 })).toThrow()
  })
})
