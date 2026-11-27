import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const out = 'C:/Users/bayur/AppData/Local/Temp/opencode/tablet'
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})

async function run(scheme) {
  const context = await browser.newContext({
    viewport: { width: 834, height: 1194 },
    deviceScaleFactor: 1.5,
    colorScheme: scheme,
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`CONSOLE: ${m.text()}`)
  })

  const shot = async (name) => {
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${out}/${scheme}-${name}.png` })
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

  await page.evaluate(() => {
    window.location.hash = '#/setelan/qris'
  })
  await page.waitForTimeout(900)
  const demo = page.getByRole('button', { name: 'Pakai demo' })
  if (await demo.count()) {
    await demo.first().click()
    await page.waitForTimeout(1200)
  }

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

  const routes = [
    ['01-kasir', '#/kasir'],
    ['02-riwayat', '#/riwayat'],
    ['03-setelan', '#/setelan'],
    ['04-sumber', '#/setelan/sumber'],
    ['05-suara', '#/setelan/suara'],
    ['06-data', '#/setelan/data'],
    ['07-keamanan', '#/setelan/keamanan'],
    ['08-tentang', '#/setelan/tentang'],
    ['09-qris', '#/setelan/qris'],
    ['10-dev', '#/dev'],
  ]

  for (const [name, hash] of routes) {
    await page.evaluate((target) => {
      window.location.hash = target
    }, hash)
    await page.waitForTimeout(1100)
    await shot(name)
  }

  console.log('ERRORS', scheme, errors.length)
  for (const error of errors.slice(0, 8)) console.log(error)
  await context.close()
}

await run('light')
await run('dark')
await browser.close()
