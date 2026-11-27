import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const source = resolve('node_modules/sql.js/dist/sql-wasm.wasm')
const target = resolve('public/assets/sql-wasm.wasm')

if (!existsSync(source)) {
  console.warn('[copy-sql-wasm] sql.js is not installed yet, skipping.')
  process.exit(0)
}

mkdirSync(dirname(target), { recursive: true })
copyFileSync(source, target)
console.log('[copy-sql-wasm] public/assets/sql-wasm.wasm updated')
