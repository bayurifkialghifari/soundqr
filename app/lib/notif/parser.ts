import type { NotificationInput, ParsedNotification, Sensitivity } from '../types'
import { isOutgoing, looksLikeOtp, parseAmountValue, pickAmount } from './amount'
import { normalizeForMatch, normalizeText } from './hash'
import { resolveTemplate, type NotificationTemplate } from './templates'

export const MATCH_THRESHOLD = 50
export const STRONG_THRESHOLD = 70

const SENDER_STOP_WORDS =
  /\s+(?:telah|berhasil|pada|dengan|sebesar|senilai|melalui|untuk|ke|di)\b.*$/i

function cleanSender(raw: string): string | null {
  let value = (raw.split('\n')[0] ?? '')
    .split(/[.,!?]/)[0]
    ?.replace(SENDER_STOP_WORDS, '')
    .trim()

  if (!value) return null
  value = value.replace(/\s+/g, ' ')
  if (value.length < 2) return null
  return value.slice(0, 40)
}

function extractSender(template: NotificationTemplate, text: string): string | null {
  for (const pattern of template.senderPatterns) {
    try {
      const regex = new RegExp(pattern, 'i')
      const match = regex.exec(text)
      if (match?.[1]) {
        const sender = cleanSender(match[1])
        if (sender) return sender
      }
    } catch {
      // Ignore a broken custom pattern, the rest of the template still works.
    }
  }

  const fallback = /\bdari\s+([A-Za-z][A-Za-z .'-]{1,40})/i.exec(text)
  return fallback?.[1] ? cleanSender(fallback[1]) : null
}

function extractWithCustomPattern(
  pattern: string | undefined,
  text: string
): { value: number; raw: string } | null {
  if (!pattern) return null

  try {
    const regex = new RegExp(pattern, 'i')
    const match = regex.exec(text)
    if (!match) return null
    const raw = match[1] ?? match[0]
    const value = parseAmountValue(raw)
    if (value == null) return null
    return { value, raw }
  } catch {
    return null
  }
}

export function autoAnnounceThreshold(sensitivity: Sensitivity): number {
  return sensitivity === 'strict' ? 75 : 60
}

export function parseNotification(
  input: NotificationInput,
  sensitivity: Sensitivity = 'normal'
): ParsedNotification {
  const template = resolveTemplate(input)
  const combined = normalizeText(
    [input.title, input.text, input.bigText, input.subText].filter(Boolean).join(' ')
  )
  const lower = normalizeForMatch(combined)

  if (!combined) {
    return fail(template, combined, 'Notifikasi kosong.')
  }

  if (looksLikeOtp(lower)) {
    return fail(template, combined, 'Terdeteksi kode OTP atau verifikasi.')
  }

  if (isOutgoing(lower)) {
    return fail(template, combined, 'Terdeteksi transaksi keluar.', 'out')
  }

  const excluded = template.excludes.find((word) => word && lower.includes(word.toLowerCase()))
  if (excluded) {
    return fail(template, combined, `Diabaikan karena kata "${excluded}".`, 'out')
  }

  const trigger = template.triggers.find((word) => word && lower.includes(word.toLowerCase()))
  const customAmount = extractWithCustomPattern(template.amountPattern, combined)
  const candidate = pickAmount(combined)
  const amount = customAmount?.value ?? candidate?.value ?? null

  if (amount == null) {
    return fail(template, combined, 'Nominal tidak ditemukan.')
  }

  const sender = extractSender(template, combined)
  const hasCurrency = /(rp\.?|idr)/i.test(combined)
  const hasQris = /\bqris\b/i.test(lower)
  const hasIncoming = /\b(masuk|diterima|menerima|bertambah|received)\b/i.test(lower)

  let confidence = 35
  if (trigger) confidence += 25
  else confidence -= 20
  if (hasCurrency) confidence += 10
  if (hasQris) confidence += 10
  if (sender) confidence += 10
  if (hasIncoming) confidence += 5
  confidence = Math.max(0, Math.min(100, confidence))

  const matched = confidence >= MATCH_THRESHOLD
  const reason = matched
    ? trigger
      ? `Cocok lewat kata "${trigger}".`
      : 'Nominal ditemukan tanpa kata kunci masuk.'
    : 'Keyakinan terlalu rendah, perlu ditinjau.'

  return {
    matched,
    amount,
    sender,
    confidence,
    reason,
    kind: hasQris ? 'qris' : template.kind ?? 'unknown',
    direction: 'in',
    text: combined,
  }
}

export function shouldAnnounce(
  parsed: ParsedNotification,
  sensitivity: Sensitivity,
  reviewLowConfidence: boolean
): 'announce' | 'review' | 'ignore' {
  if (!parsed.matched || parsed.amount == null) {
    return reviewLowConfidence ? 'review' : 'ignore'
  }

  return parsed.confidence >= autoAnnounceThreshold(sensitivity) ? 'announce' : 'review'
}

function fail(
  template: NotificationTemplate,
  text: string,
  reason: string,
  direction: 'in' | 'out' | 'unknown' = 'unknown'
): ParsedNotification {
  return {
    matched: false,
    amount: null,
    sender: null,
    confidence: 0,
    reason,
    kind: template.kind ?? 'unknown',
    direction,
    text,
  }
}
