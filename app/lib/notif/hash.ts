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

export function dedupeHash(packageName: string, amount: number, text: string): string {
  return fnv1a(`${packageName}|${amount}|${normalizeForMatch(text)}`)
}
