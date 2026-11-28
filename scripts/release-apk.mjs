import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const root = process.cwd()
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const tag = `v${version}`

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

if (built.some((item) => item.type === 'debug')) {
  console.log('')
  console.log('Catatan: varian -debug masih memakai kunci debug; hanya untuk pengujian.')
}
console.log('')
console.log('Unggah ke GitHub:')
console.log(`  gh release create ${tag} release/* --title "SoundQR ${tag}" --generate-notes`)
console.log(`  gh release upload ${tag} release/* --clobber   # kalau rilis sudah ada`)
