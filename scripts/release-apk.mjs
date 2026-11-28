import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const root = process.cwd()
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

const apk = join(root, 'android/app/build/outputs/apk/debug/app-debug.apk')
const metadata = join(root, 'android/app/build/outputs/apk/debug/output-metadata.json')
const outDir = join(root, 'release')
const tag = `v${version}`
const target = join(outDir, `SoundQR-${tag}.apk`)

let built
try {
  built = JSON.parse(readFileSync(metadata, 'utf8')).elements?.[0]
} catch {
  console.error('APK belum ada. Jalankan dulu: npm run cap:sync lalu assembleDebug.')
  process.exit(1)
}

if (built?.versionName !== version) {
  console.error(
    `Versi APK (${built?.versionName}) tidak sama dengan package.json (${version}). ` +
      'Naikkan versi, lalu bangun ulang APK.'
  )
  process.exit(1)
}

mkdirSync(outDir, { recursive: true })
rmSync(target, { force: true })
rmSync(join(outDir, 'SHA256SUMS.txt'), { force: true })
copyFileSync(apk, target)

const digest = createHash('sha256').update(readFileSync(target)).digest('hex')
writeFileSync(join(outDir, 'SHA256SUMS.txt'), `${digest}  ${basename(target)}\n`)

console.log(`APK  : release/${basename(target)}`)
console.log(`Kode : ${built.versionCode}`)
console.log(`SHA  : ${digest}`)
console.log('')
console.log('Unggah ke GitHub:')
console.log(
  `  gh release create ${tag} release/SoundQR-${tag}.apk release/SHA256SUMS.txt \\\n` +
    `    --title "SoundQR ${tag}" --generate-notes`
)
console.log(`  gh release upload ${tag} release/* --clobber   # kalau rilis sudah ada`)
