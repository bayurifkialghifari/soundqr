import { describe, expect, it } from 'vitest'
import { buildSpeechText, spokenAmount, terbilang } from '../app/lib/tts/terbilang'

describe('terbilang', () => {
  const cases: Array<[number, string]> = [
    [0, 'nol'],
    [1, 'satu'],
    [10, 'sepuluh'],
    [11, 'sebelas'],
    [12, 'dua belas'],
    [20, 'dua puluh'],
    [21, 'dua puluh satu'],
    [100, 'seratus'],
    [101, 'seratus satu'],
    [110, 'seratus sepuluh'],
    [999, 'sembilan ratus sembilan puluh sembilan'],
    [1_000, 'seribu'],
    [1_001, 'seribu satu'],
    [1_500, 'seribu lima ratus'],
    [50_000, 'lima puluh ribu'],
    [100_000, 'seratus ribu'],
    [150_000, 'seratus lima puluh ribu'],
    [1_000_000, 'satu juta'],
    [1_250_000, 'satu juta dua ratus lima puluh ribu'],
    [2_000_000_000, 'dua miliar'],
    [1_000_000_000_000, 'satu triliun'],
  ]

  it.each(cases)('membaca %i sebagai %s', (value, expected) => {
    expect(terbilang(value)).toBe(expected)
  })

  it('menambahkan rupiah saat diminta', () => {
    expect(spokenAmount(50_000)).toBe('lima puluh ribu rupiah')
    expect(spokenAmount(50_000, false)).toBe('lima puluh ribu')
  })

  it('mengisi template suara', () => {
    expect(
      buildSpeechText('{amount} telah diterima', {
        amount: 50_000,
        source: 'DANA',
      })
    ).toBe('lima puluh ribu rupiah telah diterima')

    expect(
      buildSpeechText('{source}: {amount} masuk', {
        amount: 125_000,
        source: 'GoPay',
        withRupiah: false,
      })
    ).toBe('GoPay: seratus dua puluh lima ribu masuk')
  })
})
