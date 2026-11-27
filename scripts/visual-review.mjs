import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const out = 'C:/Users/bayur/AppData/Local/Temp/opencode/shots5'
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})

async function run(scheme) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: scheme,
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`CONSOLE: ${m.text()}`)
  })

  const shot = async (name, full = false) => {
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${out}/${scheme}-${name}.png`, fullPage: full })
  }

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => location.hash !== '' && location.hash !== '#/', null, { timeout: 60_000 })
  await page.waitForTimeout(1200)

  if (page.url().includes('onboarding')) {
    await shot('00-onboarding')
    await page.getByRole('button', { name: 'Lanjut' }).click()
    await page.waitForTimeout(300)
    await page.getByRole('button', { name: /Lanjut tanpa mengaktifkan/ }).click()
    await page.waitForTimeout(300)
    await page.getByRole('button', { name: /Mulai tanpa QRIS|Lanjut ke kasir|Simpan & mulai/ }).click()
    await page.waitForTimeout(1400)
  }

  // Seed a QRIS profile.
  await page.evaluate(() => {
    window.location.hash = '#/setelan/qris'
  })
  await page.waitForTimeout(900)
  const demo = page.getByRole('button', { name: 'Pakai demo' })
  if (await demo.count()) {
    await demo.first().click()
    await page.waitForTimeout(1200)
  }

  // Seed one transaction through the simulator.
  await page.evaluate(() => {
    window.location.hash = '#/dev'
  })
  await page.waitForTimeout(900)
  const fixture = page.getByRole('button', { name: 'dana-qris-in', exact: true })
  if (await fixture.count()) {
    await fixture.first().click()
    await page.waitForTimeout(300)
    const ingest = page.getByRole('button', { name: /Proses & simpan/ })
    if (await ingest.count()) {
      await ingest.first().click()
      await page.waitForTimeout(1200)
    }
  }

  await page.evaluate(() => {
    window.location.hash = '#/kasir'
  })
  await page.waitForTimeout(2600)
  await shot('01-kasir')
  await shot('02-kasir-full', true)

  // Static QR.
  const show = page.getByRole('button', { name: /Tunjukkan QRIS/ })
  if (await show.count()) {
    await show.first().click()
    await page.waitForTimeout(1400)
    await shot('03-qr-static')
  }

  // Dynamic QR through the cashier sheet.
  await page.evaluate(() => {
    window.location.hash = '#/kasir'
  })
  await page.waitForTimeout(900)
  const preset = page.getByRole('button', { name: '50.000', exact: true })
  if (await preset.count()) {
    await preset.first().click()
    await page.waitForTimeout(300)
    await page.getByRole('button', { name: /Buat QRIS/ }).first().click()
    await page.waitForTimeout(1600)
    await shot('04-qr-dynamic')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)
  }

  await page.evaluate(() => {
    window.location.hash = '#/riwayat'
  })
  await page.waitForTimeout(1200)
  await shot('05-riwayat')
  await shot('06-riwayat-full', true)

  await page.evaluate(() => {
    window.location.hash = '#/setelan/qris'
  })
  await page.waitForTimeout(1000)
  await shot('07-qris')

  await page.evaluate(() => {
    window.location.hash = '#/setelan/sumber'
  })
  await page.waitForTimeout(1000)
  await shot('08-sumber')

  await page.evaluate(() => {
    window.location.hash = '#/setelan'
  })
  await page.waitForTimeout(1000)
  await shot('09-setelan')

  const pages = [
    ['10-dev', '#/dev'],
    ['11-tentang', '#/setelan/tentang'],
    ['12-data', '#/setelan/data'],
    ['13-suara', '#/setelan/suara'],
    ['14-keamanan', '#/setelan/keamanan'],
  ]

  for (const [name, hash] of pages) {
    await page.evaluate((target) => {
      window.location.hash = target
    }, hash)
    await page.waitForTimeout(1000)
    await shot(name)
  }

  console.log('ERRORS', scheme, errors.length)
  for (const error of errors.slice(0, 8)) console.log(error)
  await context.close()
}

await run('light')
await run('dark')
await browser.close()
