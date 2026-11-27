import { chromium } from 'playwright-core'

const executablePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({ executablePath, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })

const errors = []
page.on('console', (message) => {
  if (message.type() === 'error') {
    errors.push(`CONSOLE: ${message.text()}`)
    console.log(`CONSOLE ERROR: ${message.text().slice(0, 500)}`)
  }
})
page.on('pageerror', (error) => {
  errors.push(`PAGEERROR: ${error.message}`)
  console.log(`PAGEERROR: ${error.message}\n${error.stack?.slice(0, 700)}`)
})

const shot = (name) =>
  page.screenshot({ path: `C:/Users/bayur/AppData/Local/Temp/opencode/soundqr-${name}.png`, fullPage: true })

await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 30_000 })
await page.waitForFunction(() => location.hash !== '' && location.hash !== '#/', null, { timeout: 30_000 })
await page.waitForTimeout(600)
console.log('START URL:', page.url())

if (page.url().includes('onboarding')) {
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.waitForTimeout(400)
  await page.getByRole('button', { name: /Lanjut tanpa mengaktifkan/ }).click()
  await page.waitForTimeout(400)
  await shot('onboarding-3')
  await page.getByRole('button', { name: /Simpan & mulai|Mulai tanpa QRIS|Lanjut ke kasir/ }).click()
  await page.waitForTimeout(2_000)
}

console.log('AFTER ONBOARDING:', page.url())

// Seed a demo QRIS profile from settings so the cashier has a source.
await page.evaluate(() => {
  window.location.hash = '#/setelan/qris'
})
await page.waitForTimeout(1_200)
const demo = page.getByRole('button', { name: 'Pakai demo' })
if (await demo.count()) {
  await demo.first().click()
  await page.waitForTimeout(1_200)
}
await page.evaluate(() => {
  window.location.hash = '#/kasir'
})
await page.waitForTimeout(1_000)

await shot('kasir-empty')

for (const key of ['5', '000', '0']) {
  await page.getByRole('button', { name: key, exact: true }).click()
  await page.waitForTimeout(80)
}
await page.waitForTimeout(300)
await shot('kasir-amount')

const create = page.getByRole('button', { name: /Buat QRIS/ })
await create.first().click()
await page.waitForTimeout(2_000)
await shot('kasir-qr-dynamic')
console.log('DYNAMIC URL:', page.url())
console.log(
  'DYNAMIC TEXT:',
  (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400)
)

// Static mode through the cashier quick action.
await page.evaluate(() => {
  window.location.hash = '#/kasir'
})
await page.waitForTimeout(800)
const show = page.getByRole('button', { name: /Tunjukkan QRIS/ })
if (await show.count()) {
  await show.first().click()
  await page.waitForTimeout(1_500)
  await shot('qr-static')
  console.log(
    'STATIC TEXT:',
    (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300)
  )
}

const routes = [
  ['riwayat', '/riwayat'],
  ['setelan', '/setelan'],
  ['sumber', '/setelan/sumber'],
  ['suara', '/setelan/suara'],
  ['qris', '/setelan/qris'],
  ['keamanan', '/setelan/keamanan'],
  ['data', '/setelan/data'],
  ['tentang', '/setelan/tentang'],
  ['dev', '/dev'],
]

for (const [name, path] of routes) {
  await page.evaluate((hash) => {
    window.location.hash = `#${hash}`
  }, path)
  await page.waitForTimeout(1_000)
  const text = (await page.locator('body').innerText()).replace(/\s+/g, ' ')
  console.log(`ROUTE ${path}:`, text.slice(0, 140))
  await shot(name)
}

// Simulator: pick a fixture, ingest it, then confirm it lands in history.
await page.getByRole('button', { name: 'dana-qris-in', exact: true }).click()
await page.waitForTimeout(400)
await page.getByRole('button', { name: /Proses & simpan/ }).click()
await page.waitForTimeout(1_500)
console.log('SIMULATOR:', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300))
await shot('dev-ingested')

await page.evaluate(() => {
  window.location.hash = '#/riwayat'
})
await page.waitForTimeout(1_200)
console.log('HISTORY:', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400))
await shot('riwayat-after-ingest')

console.log('ERROR COUNT:', errors.length)
for (const error of errors.slice(0, 20)) console.log(error)

await browser.close()
