import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { chromium } from 'playwright-core'

/**
 * Renders the SoundQR launcher icon and splash bitmaps from the same vector
 * mark used by AppLogo.vue. Run with `node scripts/render-icons.mjs`.
 */
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const res = 'android/app/src/main/res'

const NAVY = '#0b4a8f'
const TEAL = '#5eead4'
const PAPER = '#eef1f6'

/**
 * Same geometry as AppLogo.vue, scaled from its 64-unit grid to the 1024
 * icon canvas so the launcher mark and the in-app logo stay identical.
 */
function glyph(scale = 1) {
  const center = 512
  const u = 16 // 64 -> 1024
  const rect = (x, y, w, h, rx, extra = '') =>
    `<rect x="${x * u}" y="${y * u}" width="${w * u}" height="${h * u}" rx="${rx * u}" ${extra}/>`

  return `
  <g transform="translate(${center} ${center}) scale(${scale}) translate(-${center} -${center})">
    <g fill="#ffffff" stroke="#ffffff">
      ${rect(12, 12, 16, 16, 3.5, 'fill="none" stroke-width="54.4"')}
      ${rect(17, 17, 6, 6, 1.2, 'stroke="none"')}
      ${rect(36, 12, 16, 16, 3.5, 'fill="none" stroke-width="54.4"')}
      ${rect(41, 17, 6, 6, 1.2, 'stroke="none"')}
      ${rect(12, 36, 16, 16, 3.5, 'fill="none" stroke-width="54.4"')}
      ${rect(17, 41, 6, 6, 1.2, 'stroke="none"')}
      ${rect(36, 36, 4, 4, 1.2, 'stroke="none"')}
      ${rect(44, 36, 4, 4, 1.2, 'stroke="none"')}
      ${rect(36, 44, 4, 4, 1.2, 'stroke="none"')}
      ${rect(44, 44, 4, 4, 1.2, 'stroke="none"')}
    </g>
    <g fill="${TEAL}">
      ${rect(25.5, 27.5, 4, 9, 2)}
      ${rect(30.5, 24.5, 4, 15, 2)}
      ${rect(35.5, 28.5, 4, 7, 2)}
    </g>
  </g>`
}

const fullIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" rx="224" fill="${NAVY}"/>
  ${glyph(1)}
</svg>`

const foreground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  ${glyph(0.88)}
</svg>`

function splash(width, height) {
  const mark = Math.round(Math.min(width, height) * 0.26)
  const fontSize = Math.round(mark * 0.3)
  const x = Math.round((width - mark) / 2)
  const y = Math.round(height * 0.42 - mark / 2)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="${PAPER}"/>
    <svg x="${x}" y="${y}" width="${mark}" height="${mark}" viewBox="0 0 1024 1024">
      <rect width="1024" height="1024" rx="224" fill="${NAVY}"/>
      ${glyph(1)}
    </svg>
    <text x="${width / 2}" y="${y + mark + fontSize * 1.6}" text-anchor="middle"
      font-family="Inter, Segoe UI, Arial, sans-serif" font-size="${fontSize}" font-weight="600"
      fill="${NAVY}" letter-spacing="${fontSize * 0.02}">SoundQR</text>
  </svg>`
}

const densities = [
  ['mdpi', 48],
  ['hdpi', 72],
  ['xhdpi', 96],
  ['xxhdpi', 144],
  ['xxxhdpi', 192],
]

const foregroundSizes = [
  ['mdpi', 108],
  ['hdpi', 162],
  ['xhdpi', 216],
  ['xxhdpi', 324],
  ['xxxhdpi', 432],
]

const splashes = [
  ['drawable/splash.png', 480, 320],
  ['drawable-land-mdpi/splash.png', 480, 320],
  ['drawable-land-hdpi/splash.png', 800, 480],
  ['drawable-land-xhdpi/splash.png', 1280, 720],
  ['drawable-land-xxhdpi/splash.png', 1600, 960],
  ['drawable-land-xxxhdpi/splash.png', 1920, 1280],
  ['drawable-port-mdpi/splash.png', 320, 480],
  ['drawable-port-hdpi/splash.png', 480, 800],
  ['drawable-port-xhdpi/splash.png', 720, 1280],
  ['drawable-port-xxhdpi/splash.png', 960, 1600],
  ['drawable-port-xxxhdpi/splash.png', 1280, 1920],
]

const browser = await chromium.launch({ executablePath: chrome, headless: true })

async function render(svg, width, height, out, transparent) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  })
  await page.setContent(
    `<style>html,body{margin:0;padding:0;background:transparent}svg{display:block}</style>${svg}`,
    { waitUntil: 'load' }
  )
  await page.evaluate(() => document.fonts.ready)
  const target = join(res, out)
  mkdirSync(dirname(target), { recursive: true })
  await page.screenshot({ path: target, omitBackground: transparent })
  await page.close()
  console.log(`${out} ${width}x${height}`)
}

for (const [density, size] of densities) {
  await render(fullIcon, size, size, `mipmap-${density}/ic_launcher.png`, false)
  await render(fullIcon, size, size, `mipmap-${density}/ic_launcher_round.png`, false)
}

for (const [density, size] of foregroundSizes) {
  await render(foreground, size, size, `mipmap-${density}/ic_launcher_foreground.png`, true)
}

for (const [out, width, height] of splashes) {
  await render(splash(width, height), width, height, out, false)
}

await browser.close()
writeFileSync(join(res, 'values/ic_launcher_background.xml'), backgroundXml())
console.log('done')

function backgroundXml() {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${NAVY}</color>
</resources>
`
}
