import { crc16 } from './crc16'
import { parseQris, type ParsedQris } from './parse'
import { QrisError, buildTlv, parseTlv, type TlvElement } from './tlv'

export interface QrisFee {
  type: 'fixed' | 'percentage'
  value: number
}

export interface ConvertOptions {
  amount: number
  fee?: QrisFee | null
}

export interface ConvertResult {
  payload: string
  crc: string
  amount: number
  before: ParsedQris
  after: ParsedQris
}

const MANAGED_TAGS = new Set(['54', '55', '56', '57', '63'])

function normalizeAmount(amount: number): number {
  if (!Number.isFinite(amount)) throw new QrisError('Nominal tidak valid.')
  const rounded = Math.round(amount)
  if (rounded <= 0) throw new QrisError('Nominal harus lebih dari 0.')
  if (rounded > 9_999_999_999_999) throw new QrisError('Nominal terlalu besar.')
  return rounded
}

function normalizeFee(fee: QrisFee | null | undefined): { type: 'fixed' | 'percentage'; value: string } | null {
  if (!fee) return null
  if (!Number.isFinite(fee.value) || fee.value <= 0) {
    throw new QrisError('Nilai biaya layanan tidak valid.')
  }

  if (fee.type === 'fixed') {
    return { type: 'fixed', value: String(Math.round(fee.value)) }
  }

  const percentage = Math.round(fee.value * 100) / 100
  if (percentage > 100) throw new QrisError('Persentase biaya maksimal 100%.')
  return { type: 'percentage', value: percentage.toFixed(2).replace(/\.?0+$/, '') }
}

export function convertQris(payload: string, options: ConvertOptions): ConvertResult {
  const before = parseQris(payload)
  if (!before.valid) {
    throw new QrisError(before.errors[0] ?? 'QRIS tidak valid.')
  }

  const amount = normalizeAmount(options.amount)
  const fee = normalizeFee(options.fee)
  const elements = parseTlv(before.payload)

  const result: TlvElement[] = []
  const hasMethodElement = elements.some((element) => element.tag === '01')
  let amountInserted = false
  let methodReplaced = false

  const insertAmount = () => {
    if (amountInserted) return
    result.push({ tag: '54', value: String(amount) })

    if (fee?.type === 'fixed') {
      result.push({ tag: '55', value: '02' })
      result.push({ tag: '56', value: fee.value })
    } else if (fee?.type === 'percentage') {
      result.push({ tag: '55', value: '03' })
      result.push({ tag: '57', value: fee.value })
    }

    amountInserted = true
  }

  for (const element of elements) {
    if (MANAGED_TAGS.has(element.tag)) continue

    if (element.tag === '01') {
      result.push({ tag: '01', value: '12' })
      methodReplaced = true
      continue
    }

    if (element.tag === '58') {
      insertAmount()
      result.push(element)
      continue
    }

    result.push(element)

    if (element.tag === '00' && !hasMethodElement) {
      result.push({ tag: '01', value: '12' })
      methodReplaced = true
    }
  }

  if (!methodReplaced) {
    result.push({ tag: '01', value: '12' })
  }

  if (!amountInserted) {
    insertAmount()
  }

  const withoutCrc = buildTlv(result)
  const crcInput = `${withoutCrc}6304`
  const crc = crc16(crcInput)
  const dynamicPayload = `${crcInput}${crc}`

  const after = parseQris(dynamicPayload)
  if (!after.valid) {
    throw new QrisError(after.errors[0] ?? 'Gagal membuat QRIS dinamis.')
  }

  return {
    payload: dynamicPayload,
    crc,
    amount,
    before,
    after,
  }
}

export function previewDynamicAmount(payload: string): number | null {
  return parseQris(payload).amount
}
