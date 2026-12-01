import { Capacitor } from '@capacitor/core'
import {
  CapacitorSQLite,
  SQLiteConnection,
  type SQLiteDBConnection,
} from '@capacitor-community/sqlite'
import { DB_NAME, DB_VERSION, MIGRATIONS } from './schema'

let sqlite: SQLiteConnection | null = null
let db: SQLiteDBConnection | null = null
let initialization: Promise<SQLiteDBConnection> | null = null
let saveTimer: ReturnType<typeof setTimeout> | null = null

export function isWeb(): boolean {
  return Capacitor.getPlatform() === 'web'
}

export function isNative(): boolean {
  return Capacitor.isNativePlatform()
}

async function installWebComponent(): Promise<void> {
  if (!isWeb()) return

  const { defineCustomElements } = await import('jeep-sqlite/loader')
  await defineCustomElements(window)

  let element = document.querySelector('jeep-sqlite')
  if (!element) {
    element = document.createElement('jeep-sqlite')
    element.setAttribute('style', 'display:none')
    element.setAttribute('wasmPath', '/assets')
    document.body.appendChild(element)
  }

  await customElements.whenDefined('jeep-sqlite')
}

const REQUIRED_TABLES = [
  'settings',
  'qris_profiles',
  'qris_charges',
  'notification_sources',
  'transactions',
  'security',
]

async function migrate(connection: SQLiteDBConnection): Promise<void> {
  const versionRows = await connection.query('PRAGMA user_version')
  const current = Number(versionRows.values?.[0]?.user_version ?? 0)

  for (let index = current; index < MIGRATIONS.length; index += 1) {
    await connection.execute(MIGRATIONS[index]!)
    await connection.query(`PRAGMA user_version = ${index + 1}`)
  }

  // A crash during the first boot can leave user_version ahead of the schema.
  // Re-running the idempotent migration repairs a partially created database.
  const tableRows = await connection.query(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name IN (${REQUIRED_TABLES.map(() => '?').join(', ')})`,
    REQUIRED_TABLES
  )
  const present = new Set((tableRows.values ?? []).map((row) => String(row.name)))
  const missing = REQUIRED_TABLES.filter((name) => !present.has(name))

  if (missing.length > 0) {
    await connection.execute(MIGRATIONS[0]!)
    await connection.query(`PRAGMA user_version = ${MIGRATIONS.length}`)
  }
}

async function seed(connection: SQLiteDBConnection): Promise<void> {
  const settings = await connection.query("SELECT value FROM settings WHERE key = 'app'")
  if (settings.values && settings.values.length > 0) return

  const now = Date.now()
  const defaults = {
    onboardingDone: false,
    theme: 'system',
    tts: {
      voice: null,
      speed: 1,
      pitch: 1,
      volume: 0.85,
      template: '{amount} telah diterima',
      withRupiah: true,
      repeat: 1,
      chime: {
        enabled: true,
        path: null,
        name: null,
        volume: 0.9,
      },
    },
    sensitivity: 'normal',
    dedupeWindowSec: 90,
    reviewLowConfidence: true,
    pinEnabled: false,
    captureEnabled: false,
    captureUntil: null,
  }

  await connection.run("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('app', ?, ?)", [
    JSON.stringify(defaults),
    now,
  ])

  const presets = [
    ['id.dana', 'DANA', 'dana'],
    ['com.gojek.gopay', 'GoPay', 'gopay'],
    ['com.gojek.merchant', 'GoBiz', 'gobiz'],
    ['com.shopeepay.id', 'ShopeePay', 'shopeepay'],
    ['id.co.ovo', 'OVO', 'ovo'],
    ['com.bca', 'BCA mobile', 'bca'],
    ['id.bmri.livin', "Livin' Mandiri", 'livin'],
    ['id.co.bri.brimo', 'BRImo', 'brimo'],
    ['com.jago.digitalbank', 'Jago', 'jago'],
    ['com.seabank.app', 'SeaBank', 'seabank'],
  ] as const

  for (const [packageName, label, templateId] of presets) {
    await connection.run(
      `INSERT OR IGNORE INTO notification_sources
       (package, label, enabled, template_id, custom_json, icon, created_at, updated_at)
       VALUES (?, ?, 0, ?, NULL, NULL, ?, ?)`,
      [packageName, label, templateId, now, now]
    )
  }

  await connection.run(
    `INSERT OR IGNORE INTO security (id, failed_attempts, locked_until, updated_at)
     VALUES (1, 0, 0, ?)`,
    [now]
  )
}

/**
 * The plugin reports a failed `load()` as "CapacitorSQLitePlugin: <cause>".
 * That text is opaque to users, so point them at the two things that actually
 * fix it: a newer build (encryption off) or clearing restored app data.
 */
function describeStartupError(error: unknown): Error {
  const message = error instanceof Error ? error.message : String(error)
  if (/CapacitorSQLitePlugin|not implemented on android/i.test(message)) {
    return new Error(
      'Mesin basis data gagal dimuat di perangkat ini. Pasang versi SoundQR terbaru atau hapus data aplikasi.'
    )
  }
  return error instanceof Error ? error : new Error('Gagal membuka basis data.')
}

export async function getDatabase(): Promise<SQLiteDBConnection> {
  if (db) return db
  if (initialization) return initialization

  initialization = (async () => {
    await installWebComponent()

    sqlite = new SQLiteConnection(CapacitorSQLite)

    if (isWeb()) {
      await sqlite.initWebStore()
    }

    const consistency = await sqlite.checkConnectionsConsistency()
    const connection = await sqlite.isConnection(DB_NAME, false)

    if (consistency.result && connection.result) {
      db = await sqlite.retrieveConnection(DB_NAME, false)
    } else {
      db = await sqlite.createConnection(DB_NAME, false, 'no-encryption', DB_VERSION, false)
    }

    await db.open()

    if (!isWeb()) {
      // PRAGMA statements can return a row. execute() maps to execSQL(), which
      // rejects result-returning statements on Android, so use query() here.
      await db.query('PRAGMA journal_mode = WAL;')
      await db.query('PRAGMA busy_timeout = 5000;')
      await db.query('PRAGMA synchronous = NORMAL;')
    }
    await db.query('PRAGMA foreign_keys = ON;')

    await migrate(db)
    await seed(db)

    if (isWeb() && sqlite) {
      await sqlite.saveToStore(DB_NAME)
    }

    return db
  })()

  try {
    return await initialization
  } catch (error) {
    initialization = null
    db = null
    sqlite = null
    throw describeStartupError(error)
  }
}

function scheduleWebSave(): void {
  if (!isWeb() || !sqlite) return
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTimer = null
    void sqlite?.saveToStore(DB_NAME).catch(() => undefined)
  }, 400)
}

export async function flushWebDatabase(): Promise<void> {
  if (!isWeb() || !sqlite) return
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = null
  }
  await sqlite.saveToStore(DB_NAME)
}

export async function query<T = Record<string, unknown>>(
  statement: string,
  values: unknown[] = []
): Promise<T[]> {
  const connection = await getDatabase()
  const result = await connection.query(statement, values)
  return (result.values ?? []) as T[]
}

export async function run(statement: string, values: unknown[] = []): Promise<void> {
  const connection = await getDatabase()
  await connection.run(statement, values)
  scheduleWebSave()
}

export async function execute(statements: string): Promise<void> {
  const connection = await getDatabase()
  await connection.execute(statements)
  scheduleWebSave()
}

/**
 * Connection handed to `withTransaction` callbacks. Statements run with the
 * plugin's own transaction flag disabled so the outer transaction is the only
 * one in play. Passing `BEGIN`/`COMMIT` as raw SQL would nest transactions on
 * both the web (jeep-sqlite) and native (Android) implementations.
 */
export interface TxConnection {
  query<T = Record<string, unknown>>(
    statement: string,
    values?: unknown[]
  ): Promise<{ values?: T[] }>
  run(statement: string, values?: unknown[]): Promise<unknown>
  execute(statements: string): Promise<unknown>
}

let transactionQueue: Promise<unknown> = Promise.resolve()

export async function withTransaction(
  callback: (connection: TxConnection) => Promise<void>
): Promise<void> {
  const next = transactionQueue.then(async () => {
    const connection = await getDatabase()
    const tx: TxConnection = {
      query: (statement, values = []) => connection.query(statement, values),
      run: (statement, values = []) => connection.run(statement, values, false),
      execute: (statements) => connection.execute(statements, false),
    }

    await connection.beginTransaction()
    try {
      await callback(tx)
      await connection.commitTransaction()
      scheduleWebSave()
    } catch (error) {
      try {
        await connection.rollbackTransaction()
      } catch {
        // The transaction may already be closed by a failed statement.
      }
      throw error
    }
  })

  transactionQueue = next.catch(() => undefined)
  return next
}

export async function resetDatabase(): Promise<void> {
  const connection = await getDatabase()
  await connection.execute(`
    DELETE FROM transactions;
    DELETE FROM qris_charges;
    DELETE FROM qris_profiles;
    DELETE FROM notification_sources;
    DELETE FROM security;
    DELETE FROM settings;
  `)
  db = null
  if (sqlite) {
    try {
      await sqlite.closeConnection(DB_NAME, false)
    } catch {
      // Connection may already be closed after a reset.
    }
    sqlite = null
  }
  initialization = null
  scheduleWebSave()
}
