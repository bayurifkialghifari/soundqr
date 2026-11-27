export interface TlvElement {
  tag: string
  value: string
  children?: TlvElement[]
}

export class QrisError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'QrisError'
  }
}

const NESTED_TAGS = new Set([
  '26',
  '27',
  '28',
  '29',
  '30',
  '31',
  '32',
  '33',
  '34',
  '35',
  '36',
  '37',
  '38',
  '39',
  '40',
  '41',
  '42',
  '43',
  '44',
  '45',
  '46',
  '47',
  '48',
  '49',
  '50',
  '51',
  '62',
  '64',
])

export function parseTlv(input: string, depth = 0): TlvElement[] {
  if (!input) return []
  if (depth > 3) throw new QrisError('Struktur QRIS terlalu dalam.')

  const elements: TlvElement[] = []
  let cursor = 0

  while (cursor < input.length) {
    if (cursor + 4 > input.length) {
      throw new QrisError('Data QRIS terpotong.')
    }

    const tag = input.slice(cursor, cursor + 2)
    const lengthText = input.slice(cursor + 2, cursor + 4)

    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(lengthText)) {
      throw new QrisError(`Tag TLV tidak valid di posisi ${cursor}.`)
    }

    const length = Number.parseInt(lengthText, 10)
    const valueStart = cursor + 4
    const valueEnd = valueStart + length

    if (valueEnd > input.length) {
      throw new QrisError(`Panjang tag ${tag} melebihi data QRIS.`)
    }

    const value = input.slice(valueStart, valueEnd)
    const element: TlvElement = { tag, value }

    if (depth < 2 && NESTED_TAGS.has(tag) && value.length >= 4) {
      try {
        const children = parseTlv(value, depth + 1)
        if (children.length > 0) element.children = children
      } catch {
        // Some acquirers put a plain string in these tags. Keep it as value.
      }
    }

    elements.push(element)
    cursor = valueEnd
  }

  return elements
}

export function buildTlv(elements: TlvElement[]): string {
  return elements
    .map((element) => {
      const value = element.value
      if (value.length > 99) {
        throw new QrisError(`Nilai tag ${element.tag} lebih dari 99 karakter.`)
      }
      return `${element.tag}${String(value.length).padStart(2, '0')}${value}`
    })
    .join('')
}

export function findTag(elements: TlvElement[], tag: string): TlvElement | undefined {
  return elements.find((element) => element.tag === tag)
}

export function findNested(elements: TlvElement[], tag: string, nestedTag: string): string | null {
  for (const element of elements) {
    if (element.tag !== tag || !element.children) continue
    const child = element.children.find((item) => item.tag === nestedTag)
    if (child) return child.value
  }
  return null
}
