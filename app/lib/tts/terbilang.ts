const SATUAN = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
]

const SKALA = ['', 'ribu', 'juta', 'miliar', 'triliun']

function duaDigit(n: number): string {
  if (n <= 11) return SATUAN[n] ?? ''
  if (n < 20) return `${SATUAN[n - 10]} belas`

  const puluh = Math.floor(n / 10)
  const sisa = n % 10
  const depan = `${SATUAN[puluh]} puluh`
  return sisa > 0 ? `${depan} ${SATUAN[sisa]}` : depan
}

function tigaDigit(n: number): string {
  const ratus = Math.floor(n / 100)
  const sisa = n % 100
  const parts: string[] = []

  if (ratus === 1) parts.push('seratus')
  else if (ratus > 1) parts.push(`${SATUAN[ratus]} ratus`)

  if (sisa > 0) parts.push(duaDigit(sisa))
  return parts.join(' ')
}

export function terbilang(value: number): string {
  if (!Number.isFinite(value)) return 'nol'
  if (value === 0) return 'nol'

  const negative = value < 0
  const absolute = Math.floor(Math.abs(value))

  if (absolute > 999_999_999_999_999) {
    return absolute.toLocaleString('id-ID')
  }

  const groups: number[] = []
  let rest = absolute
  while (rest > 0) {
    groups.push(rest % 1000)
    rest = Math.floor(rest / 1000)
  }

  const parts: string[] = []
  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const group = groups[index] ?? 0
    if (group === 0) continue

    if (index === 1 && group === 1) {
      parts.push('seribu')
      continue
    }

    parts.push(`${tigaDigit(group)} ${SKALA[index] ?? ''}`.trim())
  }

  const result = parts.join(' ').replace(/\s+/g, ' ').trim()
  return negative ? `minus ${result}` : result
}

export function spokenAmount(amount: number, withRupiah = true): string {
  const words = terbilang(amount)
  return withRupiah ? `${words} rupiah` : words
}

export function buildSpeechText(
  template: string,
  context: {
    amount: number
    source?: string | null
    sender?: string | null
    withRupiah?: boolean
  }
): string {
  const withRupiah = context.withRupiah !== false
  return template
    .replaceAll('{amount}', spokenAmount(context.amount, withRupiah))
    .replaceAll('{amount_only}', terbilang(context.amount))
    .replaceAll('{source}', context.source?.trim() || '')
    .replaceAll('{sender}', context.sender?.trim() || '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?])/g, '$1')
    .trim()
}
