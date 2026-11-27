import { normalizeForMatch } from './hash'

export interface AmountCandidate {
  value: number
  raw: string
  index: number
  score: number
  source: 'currency' | 'suffix' | 'plain'
}

const CURRENCY_PATTERN = /(?:rp\.?|idr)\s*([0-9][0-9.,\s]*)/gi
const LABEL_PATTERN =
  /(?:sebesar|nominal|jumlah|total)\s*:?\s*(?:rp\.?|idr)?\s*([0-9][0-9.,]*)/gi
const SUFFIX_PATTERN = /([0-9]+(?:[.,][0-9]+)?)\s*(rb|ribu|jt|juta|k)\b/gi
const PLAIN_PATTERN = /\b([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]{4,})(?:[.,][0-9]{2})?\b/g

const POSITIVE_CONTEXT =
  /(masuk|diterima|menerima|bertambah|pembayaran|qris|transfer masuk|received|paid|berhasil)/
const NEGATIVE_CONTEXT =
  /(saldo|sisa|tagihan|keluar|kirim|top up|topup|biaya|admin|otp|kode verifikasi|pin|password)/
const OUTGOING_PATTERN =
  /(kamu (berhasil )?(mengirim|transfer)|berhasil dikirim|transfer ke|pembayaran ke|telah keluar|keluar sebesar|dana keluar)/
const OTP_PATTERN = /(otp|kode verifikasi|kode rahasia|password|pin kamu)/

export function parseAmountValue(raw: string, unit?: string): number | null {
  return normalizeNumber(raw, unit)
}

function normalizeNumber(raw: string, unit?: string): number | null {
  const cleaned = raw.replace(/\s/g, '').replace(/[^\d.,]/g, '')
  if (!cleaned) return null

  const lowerUnit = unit?.toLowerCase()
  const multiplier = lowerUnit === 'rb' || lowerUnit === 'ribu' || lowerUnit === 'k'
    ? 1_000
    : lowerUnit === 'jt' || lowerUnit === 'juta'
      ? 1_000_000
      : 1

  const lastDot = cleaned.lastIndexOf('.')
  const lastComma = cleaned.lastIndexOf(',')
  let normalized = cleaned

  if (lastDot >= 0 && lastComma >= 0) {
    if (lastDot > lastComma) {
      normalized = cleaned.replace(/,/g, '')
    } else {
      normalized = cleaned.replace(/\./g, '').replace(',', '.')
    }
  } else if (lastDot >= 0 || lastComma >= 0) {
    const separator = lastDot >= 0 ? '.' : ','
    const parts = cleaned.split(separator)
    const fraction = parts[parts.length - 1] ?? ''

    if (parts.length > 2) {
      normalized = parts.join('')
    } else if (fraction.length === 3 && multiplier === 1) {
      normalized = parts.join('')
    } else if (separator === '.') {
      normalized = cleaned
    } else {
      normalized = cleaned.replace(',', '.')
    }
  }

  const parsed = Number.parseFloat(normalized)
  if (!Number.isFinite(parsed)) return null

  const result = parsed * multiplier
  if (result < 1 || result > 999_999_999_999) return null
  return Math.round(result)
}

function contextScore(text: string, index: number, raw: string): number {
  const before = normalizeForMatch(text.slice(Math.max(0, index - 45), index))
  const after = normalizeForMatch(text.slice(index + raw.length, index + raw.length + 45))
  const context = `${before} ${after}`

  let score = 0
  if (POSITIVE_CONTEXT.test(context)) score += 3
  if (NEGATIVE_CONTEXT.test(context)) score -= 5
  if (/^0\d{5,}$/.test(raw.replace(/[.,\s]/g, ''))) score -= 4
  return score
}

export function extractAmountCandidates(text: string): AmountCandidate[] {
  const candidates: AmountCandidate[] = []
  const seen = new Set<string>()

  const push = (candidate: AmountCandidate | null) => {
    if (!candidate) return
    const key = `${candidate.index}:${candidate.value}`
    if (seen.has(key)) return
    seen.add(key)
    candidates.push(candidate)
  }

  for (const match of text.matchAll(CURRENCY_PATTERN)) {
    const raw = match[1]?.trim() ?? ''
    const value = normalizeNumber(raw)
    if (value == null || match.index == null) continue
    push({
      value,
      raw: match[0],
      index: match.index,
      score: 4 + contextScore(text, match.index, match[0]),
      source: 'currency',
    })
  }

  for (const match of text.matchAll(LABEL_PATTERN)) {
    const raw = match[1]?.trim() ?? ''
    const value = normalizeNumber(raw)
    if (value == null || match.index == null) continue
    push({
      value,
      raw: match[0],
      index: match.index,
      score: 3 + contextScore(text, match.index, match[0]),
      source: 'plain',
    })
  }

  for (const match of text.matchAll(SUFFIX_PATTERN)) {    const raw = match[0]
    const value = normalizeNumber(match[1] ?? '', match[2])
    if (value == null || match.index == null) continue
    push({
      value,
      raw,
      index: match.index,
      score: 2 + contextScore(text, match.index, raw),
      source: 'suffix',
    })
  }

  for (const match of text.matchAll(PLAIN_PATTERN)) {
    const raw = match[0]
    const value = normalizeNumber(raw)
    if (value == null || match.index == null) continue
    const hasThousands = /[.,]/.test(raw)
    push({
      value,
      raw,
      index: match.index,
      score: (hasThousands ? 1 : 0) + contextScore(text, match.index, raw),
      source: 'plain',
    })
  }

  return candidates
}

export function pickAmount(text: string): AmountCandidate | null {
  const candidates = extractAmountCandidates(text)
  if (candidates.length === 0) return null

  return candidates.reduce((best, current) => {
    if (current.score > best.score) return current
    if (current.score === best.score && current.value > best.value) return current
    return best
  })
}

export function isOutgoing(text: string): boolean {
  return OUTGOING_PATTERN.test(normalizeForMatch(text))
}

export function looksLikeOtp(text: string): boolean {
  return OTP_PATTERN.test(normalizeForMatch(text))
}
