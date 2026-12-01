export function normalizeText(value: string): string {
  return value
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function normalizeForMatch(value: string): string {
  return normalizeText(value).toLowerCase()
}

export function fnv1a(value: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

/**
 * Identity of one notification. Two payments with the same amount and text are
 * still two different notifications, so the notification key and post time are
 * part of the hash. A re-delivered or replayed notification keeps the same
 * hash and is not counted twice.
 */
export function eventHash(
  packageName: string,
  amount: number,
  text: string,
  notificationKey: string | null | undefined,
  postedAt: number
): string {
  const key = notificationKey ?? ''
  const seconds = Number.isFinite(postedAt) ? Math.floor(postedAt / 1000) : 0
  return fnv1a(`${packageName}|${amount}|${normalizeForMatch(text)}|${key}|${seconds}`)
}
