const byPackage: Record<string, string> = {
  'id.dana': 'dana',
  'com.gojek.gopay': 'gopay',
  'com.gojek.app': 'gopay',
  'com.gojek.merchant': 'gobiz',
  'com.shopeepay.id': 'shopeepay',
  'id.co.ovo': 'ovo',
  'com.bca': 'bca',
  'id.bmri.livin': 'livin',
  'id.co.bri.brimo': 'brimo',
  'com.jago.digitalbank': 'jago',
  'com.seabank.app': 'seabank',
}

const byLabel: Array<[string, string]> = [
  ['dana', 'dana'],
  ['gopay', 'gopay'],
  ['gobiz', 'gobiz'],
  ['shopee', 'shopeepay'],
  ['ovo', 'ovo'],
  ['bca', 'bca'],
  ['mandiri', 'livin'],
  ['livin', 'livin'],
  ['bri', 'brimo'],
  ['brimo', 'brimo'],
  ['jago', 'jago'],
  ['seabank', 'seabank'],
]

/** Maps a notification source to a bundled brand logo id. */
export function brandFor(sourcePackage?: string | null, label?: string | null): string | null {
  if (sourcePackage && byPackage[sourcePackage]) return byPackage[sourcePackage]
  const lower = (label ?? '').toLowerCase()
  for (const [needle, id] of byLabel) {
    if (lower.includes(needle)) return id
  }
  return null
}
