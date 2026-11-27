import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import QRCode from 'qrcode'

const out = 'C:/Users/bayur/AppData/Local/Temp/opencode/shots2'
const qrPath = 'C:/Users/bayur/AppData/Local/Temp/opencode/onboarding-qris.png'
mkdirSync(out, { recursive: true })

const payload =
  '00020101021126640014ID.CO.QRIS.WWW011693600000000000010215ID10200839201940303UMI5204581253033605802ID5916WARUNG KOPI DEMO6007JAKARTA6304C762'

await QRCode.toFile(qrPath, payload, { width: 720, margin: 4 })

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

  const shot = async (name) => {
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${out}/${scheme}-${name}.png`, fullPage: true })
    console.log('SHOT', scheme, name)
  }

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => location.hash !== '' && location.hash !== '#/', null, {
    timeout: 60_000,
  })
  await page.waitForTimeout(1200)

  await shot('01-intro')
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await shot('02-notifications')
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await shot('03-qris-empty')

  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: /Pilih gambar QRIS/ }).click(),
  ])
  await chooser.setFiles(qrPath)
  await page.waitForTimeout(1200)
  await shot('04-qris-parsed')

  console.log('ERRORS', scheme, errors.length)
  for (const error of errors.slice(0, 8)) console.log(error)
  await context.close()
}

await run('dark')
await run('light')
await browser.close()
