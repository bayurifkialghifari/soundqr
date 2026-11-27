import { crc16 } from './crc16'
import { QrisError, buildTlv, findTag, parseTlv, type TlvElement } from './tlv'

export type QrisMethod = 'static' | 'dynamic'

export interface ParsedQris {
  payload: string
  valid: boolean
  errors: string[]
  warnings: string[]
  method: QrisMethod
  merchantName: string
  merchantCity: string
  nmid: string
  provider: string
  merchantPan: string
  mcc: string
  currency: string
  country: string
  amount: number | null
  crc: string
  elements: TlvElement[]
}

const REQUIRED_TAGS = ['00', '53', '58', '59', '60', '63'] as const

export function isQrisPayload(value: string): boolean {
  const payload = value.trim()
  return payload.startsWith('000201') && payload.length > 20
}

export function parseQris(input: string): ParsedQris {
  const payload = input.replace(/\r?\n/g, '').trim()
  const errors: string[] = []
  const warnings: string[] = []

  if (!payload) {
    return emptyParsed(payload, ['Payload QRIS kosong.'])
  }

  let elements: TlvElement[] = []
  try {
    elements = parseTlv(payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Struktur QRIS tidak valid.'
    return emptyParsed(payload, [message])
  }

  for (const tag of REQUIRED_TAGS) {
    if (!findTag(elements, tag)) errors.push(`Tag wajib ${tag} tidak ditemukan.`)
  }

  const format = findTag(elements, '00')?.value
  if (format && format !== '01') errors.push('Payload format indicator harus 01.')

  const country = findTag(elements, '58')?.value ?? ''
  if (country && country !== 'ID') errors.push('Kode negara harus ID.')

  const currency = findTag(elements, '53')?.value ?? ''
  if (currency && currency !== '360') errors.push('Mata uang harus 360 (IDR).')

  const crcElement = findTag(elements, '63')
  let crc = crcElement?.value ?? ''
  if (crcElement && crcElement.value.length !== 4) {
    errors.push('Panjang CRC harus 4 karakter.')
  }

  if (crcElement) {
    const crcMarker = payload.lastIndexOf('6304')
    if (crcMarker < 0) {
      errors.push('CRC tidak berada di akhir payload.')
    } else {
      const crcInput = payload.slice(0, crcMarker + 4)
      const expected = crc16(crcInput)
      if (expected !== crc.toUpperCase()) {
        errors.push(`CRC tidak cocok. Seharusnya ${expected}.`)
      }
      crc = crc.toUpperCase()
    }
  }

  const pointOfInitiation = findTag(elements, '01')?.value
  const method: QrisMethod = pointOfInitiation === '12' ? 'dynamic' : 'static'
  if (!pointOfInitiation) warnings.push('Tag metode tidak ada, dianggap QRIS statis.')

  let nmid = ''
  let provider = ''
  let merchantPan = ''
  for (const element of elements) {
    const numeric = Number.parseInt(element.tag, 10)
    if (numeric < 26 || numeric > 51) continue

    if (element.children) {
      nmid ||= element.children.find((child) => child.tag === '02')?.value ?? ''
      provider ||= element.children.find((child) => child.tag === '00')?.value ?? ''
      merchantPan ||= element.children.find((child) => child.tag === '01')?.value ?? ''
    } else if (element.value.startsWith('ID.')) {
      provider ||= element.value
    }
  }

  if (!nmid) warnings.push('NMID tidak ditemukan. Pastikan QRIS ini dari merchant resmi.')

  const amountText = findTag(elements, '54')?.value
  let amount: number | null = null
  if (amountText) {
    const parsed = Number.parseFloat(amountText.replace(',', '.'))
    if (Number.isFinite(parsed) && parsed > 0) amount = Math.round(parsed)
    else warnings.push('Nominal pada QRIS tidak valid.')
  }

  if (method === 'dynamic' && !amount) {
    warnings.push('QRIS bertanda dinamis tetapi tidak punya nominal.')
  }

  const merchantName = findTag(elements, '59')?.value ?? ''
  if (!merchantName) errors.push('Nama merchant kosong.')

  const merchantCity = findTag(elements, '60')?.value ?? ''
  if (!merchantCity) errors.push('Kota merchant kosong.')

  return {
    payload,
    valid: errors.length === 0,
    errors,
    warnings,
    method,
    merchantName,
    merchantCity,
    nmid,
    provider,
    merchantPan,
    mcc: findTag(elements, '52')?.value ?? '',
    currency,
    country,
    amount,
    crc,
    elements,
  }
}

export function validateQris(input: string): { valid: boolean; errors: string[]; warnings: string[] } {
  const parsed = parseQris(input)
  return { valid: parsed.valid, errors: parsed.errors, warnings: parsed.warnings }
}

function emptyParsed(payload: string, errors: string[]): ParsedQris {
  return {
    payload,
    valid: false,
    errors,
    warnings: [],
    method: 'static',
    merchantName: '',
    merchantCity: '',
    nmid: '',
    provider: '',
    merchantPan: '',
    mcc: '',
    currency: '',
    country: '',
    amount: null,
    crc: '',
    elements: [],
  }
}

export function buildDemoQris(): string {
  const merchantAccount = buildTlv([
    { tag: '00', value: 'ID.CO.QRIS.WWW' },
    { tag: '01', value: '9360000000000001' },
    { tag: '02', value: 'ID1020083920194' },
    { tag: '03', value: 'UMI' },
  ])

  const withoutCrc = buildTlv([
    { tag: '00', value: '01' },
    { tag: '01', value: '11' },
    { tag: '26', value: merchantAccount },
    { tag: '52', value: '5812' },
    { tag: '53', value: '360' },
    { tag: '58', value: 'ID' },
    { tag: '59', value: 'WARUNG KOPI DEMO' },
    { tag: '60', value: 'JAKARTA' },
  ])

  const crcInput = `${withoutCrc}6304`
  return `${crcInput}${crc16(crcInput)}`
}

export { QrisError }
