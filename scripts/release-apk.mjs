import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const root = process.cwd()
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const tag = `v${version}`

/** Everything between `## [version]` and the next `## ` heading. */
function changelogSection(markdown, target) {
  const start = markdown.indexOf(`## [${target}]`)
  if (start === -1) return null
  const rest = markdown.slice(start)
  const next = rest.indexOf('\n## ', 1)
  return (next === -1 ? rest : rest.slice(0, next)).trim()
}

// The changelog is part of the release, so refuse to build assets without it.
const changelog = changelogSection(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), version)
if (!changelog) {
  console.error(
    `CHANGELOG.md belum punya bagian [${version}]. Catat perubahannya dulu sebelum merilis.`
  )
  process.exit(1)
}

// The About screen reads releases[0], so a stale first entry shows the old
// version in a brand-new APK.
const newestUserNote = /version:\s*'([\d.]+)'/.exec(
  readFileSync(join(root, 'app/lib/releases.ts'), 'utf8')
)?.[1]
if (newestUserNote !== version) {
  console.error(
    `app/lib/releases.ts dimulai dari ${newestUserNote ?? 'versi tidak dikenal'}, ` +
      `bukan ${version}. Tambahkan catatan rilis pengguna dulu.`
  )
  process.exit(1)
}

const variants = [
  { type: 'release', dir: 'android/app/build/outputs/apk/release', file: 'app-release.apk' },
  { type: 'debug', dir: 'android/app/build/outputs/apk/debug', file: 'app-debug.apk' },
]

const built = variants
  .filter((item) => existsSync(join(root, item.dir, item.file)))
  .map((item) => ({
    ...item,
    metadata: JSON.parse(readFileSync(join(root, item.dir, 'output-metadata.json'), 'utf8')).elements?.[0],
    name: `SoundQR-${tag}${item.type === 'release' ? '' : '-debug'}.apk`,
  }))

if (built.length === 0) {
  console.error('APK belum ada. Jalankan dulu: npm run cap:sync lalu assembleDebug/assembleRelease.')
  process.exit(1)
}

const mismatched = built.find((item) => item.metadata?.versionName !== version)
if (mismatched) {
  console.error(
    `Versi APK ${mismatched.type} (${mismatched.metadata?.versionName}) tidak sama dengan ` +
      `package.json (${version}). Naikkan versi, lalu bangun ulang APK.`
  )
  process.exit(1)
}

const outDir = join(root, 'release')
mkdirSync(outDir, { recursive: true })

const sums = []
for (const item of built) {
  const target = join(outDir, item.name)
  rmSync(target, { force: true })
  copyFileSync(join(root, item.dir, item.file), target)

  const digest = createHash('sha256').update(readFileSync(target)).digest('hex')
  sums.push(`${digest}  ${basename(target)}`)

  console.log(`APK  : release/${item.name} (${item.type}, kode ${item.metadata.versionCode})`)
  console.log(`SHA  : ${digest}`)
}

writeFileSync(join(outDir, 'SHA256SUMS.txt'), sums.join('\n') + '\n')

// Release body comes from CHANGELOG.md so notes never drift from the code.
const notesFile = join(outDir, `${tag}-catatan.md`)
writeFileSync(
  notesFile,
  [
    `## SoundQR ${tag}`,
    '',
    changelog.replace(/^## \[[^\]]+\][^\n]*\n?/, '').trim(),
    '',
    '### Checksum',
    '',
    '```',
    sums.join('\n'),
    '```',
    '',
    'Panduan pasang dan izin ada di `docs/android.md`.',
    '',
  ].join('\n')
)
console.log(`Catatan: release/${basename(notesFile)}`)

if (built.some((item) => item.type === 'debug')) {
  console.log('')
  console.log('Catatan: varian -debug masih memakai kunci debug; hanya untuk pengujian.')
}
console.log('')
console.log('Unggah ke GitHub:')
console.log(
  `  gh release create ${tag} release/SoundQR-${tag}*.apk release/SHA256SUMS.txt ` +
    `--title "SoundQR ${tag}" --notes-file release/${tag}-catatan.md`
)
console.log(
  `  gh release upload ${tag} release/SoundQR-${tag}*.apk release/SHA256SUMS.txt --clobber   # kalau rilis sudah ada`
)
console.log(`  gh release edit ${tag} --notes-file release/${tag}-catatan.md`)
