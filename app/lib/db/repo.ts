import { withTransaction, query, run } from './database'
import type {
  AppSettings,
  CustomRule,
  NotificationSource,
  QrisCharge,
  QrisProfile,
  Transaction,
  TransactionStatus,
} from '../types'

export const DEFAULT_SETTINGS: AppSettings = {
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

export function mergeSettings(stored: Partial<AppSettings> | null): AppSettings {
  if (!stored) return structuredClone(DEFAULT_SETTINGS)

  const legacy = stored.tts as (Partial<AppSettings['tts']> & { engine?: string }) | undefined
  const voice =
    typeof legacy?.voice === 'string' && legacy.voice.trim() ? legacy.voice : null
  const tts = { ...(stored.tts ?? {}) } as Partial<AppSettings['tts']> & { engine?: string }
  delete tts.engine

  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    tts: {
      ...DEFAULT_SETTINGS.tts,
      ...tts,
      voice,
      chime: {
        ...DEFAULT_SETTINGS.tts.chime,
        ...(stored.tts?.chime ?? {}),
      },
    },
  }
}

export async function loadSettings(): Promise<AppSettings> {
  const rows = await query<{ value: string }>("SELECT value FROM settings WHERE key = 'app'")
  if (!rows[0]?.value) return structuredClone(DEFAULT_SETTINGS)
  try {
    return mergeSettings(JSON.parse(rows[0].value) as Partial<AppSettings>)
  } catch {
    return structuredClone(DEFAULT_SETTINGS)
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await run("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('app', ?, ?)", [
    JSON.stringify(settings),
    Date.now(),
  ])
}

interface SourceRow {
  package: string
  label: string
  enabled: number
  template_id: string | null
  custom_json: string | null
  icon: string | null
  created_at: number
  updated_at: number
}

function mapSource(row: SourceRow): NotificationSource {
  let custom: CustomRule | null = null
  if (row.custom_json) {
    try {
      custom = JSON.parse(row.custom_json) as CustomRule
    } catch {
      custom = null
    }
  }

  return {
    package: row.package,
    label: row.label,
    enabled: row.enabled === 1,
    templateId: row.template_id,
    custom,
    icon: row.icon,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listSources(): Promise<NotificationSource[]> {
  const rows = await query<SourceRow>(
    'SELECT * FROM notification_sources ORDER BY enabled DESC, label COLLATE NOCASE ASC'
  )
  return rows.map(mapSource)
}

export async function getSource(packageName: string): Promise<NotificationSource | null> {
  const rows = await query<SourceRow>('SELECT * FROM notification_sources WHERE package = ?', [
    packageName,
  ])
  return rows[0] ? mapSource(rows[0]) : null
}

export async function upsertSource(source: NotificationSource): Promise<void> {
  await run(
    `INSERT INTO notification_sources
      (package, label, enabled, template_id, custom_json, icon, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(package) DO UPDATE SET
       label = excluded.label,
       enabled = excluded.enabled,
       template_id = excluded.template_id,
       custom_json = excluded.custom_json,
       icon = excluded.icon,
       updated_at = excluded.updated_at`,
    [
      source.package,
      source.label,
      source.enabled ? 1 : 0,
      source.templateId,
      source.custom ? JSON.stringify(source.custom) : null,
      source.icon,
      source.createdAt,
      Date.now(),
    ]
  )
}

export async function setSourceEnabled(packageName: string, enabled: boolean): Promise<void> {
  await run('UPDATE notification_sources SET enabled = ?, updated_at = ? WHERE package = ?', [
    enabled ? 1 : 0,
    Date.now(),
    packageName,
  ])
}

export async function deleteSource(packageName: string): Promise<void> {
  await run('DELETE FROM notification_sources WHERE package = ?', [packageName])
}

interface QrisRow {
  id: string
  label: string
  merchant_name: string
  merchant_city: string
  nmid: string
  provider: string
  payload_static: string
  is_primary: number
  source: string
  created_at: number
  updated_at: number
}

function mapQris(row: QrisRow): QrisProfile {
  return {
    id: row.id,
    label: row.label,
    merchantName: row.merchant_name,
    merchantCity: row.merchant_city,
    nmid: row.nmid,
    provider: row.provider,
    payloadStatic: row.payload_static,
    isPrimary: row.is_primary === 1,
    source: row.source as QrisProfile['source'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listQris(): Promise<QrisProfile[]> {
  const rows = await query<QrisRow>(
    'SELECT * FROM qris_profiles ORDER BY is_primary DESC, updated_at DESC'
  )
  return rows.map(mapQris)
}

export async function getQris(id: string): Promise<QrisProfile | null> {
  const rows = await query<QrisRow>('SELECT * FROM qris_profiles WHERE id = ?', [id])
  return rows[0] ? mapQris(rows[0]) : null
}

export async function getPrimaryQris(): Promise<QrisProfile | null> {
  const rows = await query<QrisRow>(
    'SELECT * FROM qris_profiles ORDER BY is_primary DESC, updated_at DESC LIMIT 1'
  )
  return rows[0] ? mapQris(rows[0]) : null
}

export async function saveQris(profile: QrisProfile): Promise<void> {
  await withTransaction(async (connection) => {
    const countRows = await connection.query('SELECT COUNT(*) AS total FROM qris_profiles')
    const total = Number(countRows.values?.[0]?.total ?? 0)
    const makePrimary = profile.isPrimary || total === 0

    if (makePrimary) {
      await connection.run('UPDATE qris_profiles SET is_primary = 0')
    }

    await connection.run(
      `INSERT INTO qris_profiles
        (id, label, merchant_name, merchant_city, nmid, provider, payload_static,
         is_primary, source, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         label = excluded.label,
         merchant_name = excluded.merchant_name,
         merchant_city = excluded.merchant_city,
         nmid = excluded.nmid,
         provider = excluded.provider,
         payload_static = excluded.payload_static,
         is_primary = excluded.is_primary,
         source = excluded.source,
         updated_at = excluded.updated_at`,
      [
        profile.id,
        profile.label,
        profile.merchantName,
        profile.merchantCity,
        profile.nmid,
        profile.provider,
        profile.payloadStatic,
        makePrimary ? 1 : 0,
        profile.source,
        profile.createdAt,
        Date.now(),
      ]
    )
  })
}

export async function updateQrisDetails(
  id: string,
  values: { label?: string; merchantName?: string; merchantCity?: string }
): Promise<void> {
  const fields: string[] = []
  const params: unknown[] = []

  if (values.label !== undefined) {
    fields.push('label = ?')
    params.push(values.label)
  }
  if (values.merchantName !== undefined) {
    fields.push('merchant_name = ?')
    params.push(values.merchantName)
  }
  if (values.merchantCity !== undefined) {
    fields.push('merchant_city = ?')
    params.push(values.merchantCity)
  }

  if (fields.length === 0) return
  fields.push('updated_at = ?')
  params.push(Date.now(), id)
  await run(`UPDATE qris_profiles SET ${fields.join(', ')} WHERE id = ?`, params)
}

export async function setPrimaryQris(id: string): Promise<void> {
  await withTransaction(async (connection) => {
    await connection.run('UPDATE qris_profiles SET is_primary = 0')
    await connection.run('UPDATE qris_profiles SET is_primary = 1, updated_at = ? WHERE id = ?', [
      Date.now(),
      id,
    ])
  })
}

export async function deleteQris(id: string): Promise<void> {
  await run('DELETE FROM qris_profiles WHERE id = ?', [id])
}

interface ChargeRow {
  id: string
  qris_id: string | null
  amount: number
  fee_type: string
  fee_value: number
  payload_dynamic: string
  status: string
  created_at: number
  expires_at: number | null
  paid_tx_id: string | null
}

function mapCharge(row: ChargeRow): QrisCharge {
  return {
    id: row.id,
    qrisId: row.qris_id,
    amount: Number(row.amount),
    feeType: row.fee_type as QrisCharge['feeType'],
    feeValue: Number(row.fee_value),
    payloadDynamic: row.payload_dynamic,
    status: row.status as QrisCharge['status'],
    createdAt: Number(row.created_at),
    expiresAt: row.expires_at == null ? null : Number(row.expires_at),
    paidTxId: row.paid_tx_id,
  }
}

export async function createCharge(charge: QrisCharge): Promise<void> {
  await run(
    `INSERT INTO qris_charges
      (id, qris_id, amount, fee_type, fee_value, payload_dynamic, status, created_at, expires_at, paid_tx_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      charge.id,
      charge.qrisId,
      charge.amount,
      charge.feeType,
      charge.feeValue,
      charge.payloadDynamic,
      charge.status,
      charge.createdAt,
      charge.expiresAt,
      charge.paidTxId,
    ]
  )
}

export async function getPendingChargeByAmount(
  amount: number,
  now = Date.now()
): Promise<QrisCharge | null> {
  const rows = await query<ChargeRow>(
    `SELECT * FROM qris_charges
     WHERE status = 'pending' AND amount = ? AND (expires_at IS NULL OR expires_at > ?)
     ORDER BY created_at ASC LIMIT 1`,
    [amount, now]
  )
  return rows[0] ? mapCharge(rows[0]) : null
}

export async function markChargePaid(id: string, transactionId: string): Promise<void> {
  await run("UPDATE qris_charges SET status = 'paid', paid_tx_id = ? WHERE id = ?", [
    transactionId,
    id,
  ])
}

export async function expireStaleCharges(now = Date.now()): Promise<void> {
  await run(
    "UPDATE qris_charges SET status = 'expired' WHERE status = 'pending' AND expires_at IS NOT NULL AND expires_at <= ?",
    [now]
  )
}

export async function listPendingCharges(now = Date.now()): Promise<QrisCharge[]> {
  const rows = await query<ChargeRow>(
    `SELECT * FROM qris_charges
     WHERE status = 'pending' AND (expires_at IS NULL OR expires_at > ?)
     ORDER BY created_at DESC`,
    [now]
  )
  return rows.map(mapCharge)
}

export async function getCharge(id: string): Promise<QrisCharge | null> {
  const rows = await query<ChargeRow>('SELECT * FROM qris_charges WHERE id = ?', [id])
  return rows[0] ? mapCharge(rows[0]) : null
}

export async function cancelCharge(id: string): Promise<void> {
  await run("UPDATE qris_charges SET status = 'canceled' WHERE id = ? AND status = 'pending'", [id])
}

interface TransactionRow {
  id: string
  source_package: string
  source_label: string
  amount: number
  sender: string | null
  kind: string
  confidence: number
  status: string
  qris_id: string | null
  charge_id: string | null
  raw_title: string
  raw_text: string
  notification_key: string | null
  posted_at: number
  captured_at: number
  spoken_at: number | null
  tts_text: string | null
  dedupe_hash: string
}

export function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    sourcePackage: row.source_package,
    sourceLabel: row.source_label,
    amount: Number(row.amount),
    sender: row.sender,
    kind: row.kind,
    confidence: Number(row.confidence),
    status: row.status as TransactionStatus,
    qrisId: row.qris_id,
    chargeId: row.charge_id,
    rawTitle: row.raw_title,
    rawText: row.raw_text,
    notificationKey: row.notification_key,
    postedAt: Number(row.posted_at),
    capturedAt: Number(row.captured_at),
    spokenAt: row.spoken_at == null ? null : Number(row.spoken_at),
    ttsText: row.tts_text,
    dedupeHash: row.dedupe_hash,
  }
}

export async function getTransactionByHash(hash: string): Promise<Transaction | null> {
  const rows = await query<TransactionRow>('SELECT * FROM transactions WHERE dedupe_hash = ?', [
    hash,
  ])
  return rows[0] ? mapTransaction(rows[0]) : null
}

/**
 * Rows stored before 0.5.5 used a content-only hash. Match the identity of the
 * same notification (package, amount, text, key, post time) so a replay after
 * an update does not add a duplicate entry.
 */
export async function findSameNotification(
  packageName: string,
  amount: number,
  rawText: string,
  notificationKey: string | null,
  postedAt: number
): Promise<Transaction | null> {
  const rows = await query<TransactionRow>(
    `SELECT * FROM transactions
      WHERE source_package = ? AND amount = ? AND raw_text = ?
        AND IFNULL(notification_key, '') = IFNULL(?, '')
        AND ABS(posted_at - ?) <= 3000
      LIMIT 1`,
    [packageName, amount, rawText, notificationKey, postedAt]
  )
  return rows[0] ? mapTransaction(rows[0]) : null
}

export async function getTransaction(id: string): Promise<Transaction | null> {
  const rows = await query<TransactionRow>('SELECT * FROM transactions WHERE id = ?', [id])
  return rows[0] ? mapTransaction(rows[0]) : null
}

export async function insertTransaction(
  transaction: Transaction,
  connection?: Parameters<Parameters<typeof withTransaction>[0]>[0]
): Promise<void> {
  const sql = `INSERT INTO transactions
    (id, source_package, source_label, amount, sender, kind, confidence, status,
     qris_id, charge_id, raw_title, raw_text, notification_key, posted_at, captured_at,
     spoken_at, tts_text, dedupe_hash)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

  const values = [
    transaction.id,
    transaction.sourcePackage,
    transaction.sourceLabel,
    transaction.amount,
    transaction.sender,
    transaction.kind,
    transaction.confidence,
    transaction.status,
    transaction.qrisId,
    transaction.chargeId,
    transaction.rawTitle,
    transaction.rawText,
    transaction.notificationKey,
    transaction.postedAt,
    transaction.capturedAt,
    transaction.spokenAt,
    transaction.ttsText,
    transaction.dedupeHash,
  ]

  if (connection) {
    await connection.run(sql, values)
  } else {
    await run(sql, values)
  }
}

export async function updateTransaction(
  id: string,
  values: Partial<Pick<Transaction, 'status' | 'spokenAt' | 'ttsText' | 'qrisId' | 'chargeId'>>
): Promise<void> {
  const fields: string[] = []
  const params: unknown[] = []

  if (values.status !== undefined) {
    fields.push('status = ?')
    params.push(values.status)
  }
  if (values.spokenAt !== undefined) {
    fields.push('spoken_at = ?')
    params.push(values.spokenAt)
  }
  if (values.ttsText !== undefined) {
    fields.push('tts_text = ?')
    params.push(values.ttsText)
  }
  if (values.qrisId !== undefined) {
    fields.push('qris_id = ?')
    params.push(values.qrisId)
  }
  if (values.chargeId !== undefined) {
    fields.push('charge_id = ?')
    params.push(values.chargeId)
  }

  if (fields.length === 0) return
  params.push(id)
  await run(`UPDATE transactions SET ${fields.join(', ')} WHERE id = ?`, params)
}

export async function deleteTransaction(id: string): Promise<void> {
  await run('DELETE FROM transactions WHERE id = ?', [id])
}

export async function listTransactions(options?: {
  limit?: number
  status?: TransactionStatus
  sourcePackage?: string
  since?: number
}): Promise<Transaction[]> {
  const limit = Math.min(Math.max(options?.limit ?? 100, 1), 500)
  const conditions: string[] = []
  const params: unknown[] = []

  if (options?.status) {
    conditions.push('status = ?')
    params.push(options.status)
  }
  if (options?.sourcePackage) {
    conditions.push('source_package = ?')
    params.push(options.sourcePackage)
  }
  if (options?.since) {
    conditions.push('captured_at >= ?')
    params.push(options.since)
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const rows = await query<TransactionRow>(
    `SELECT * FROM transactions ${where} ORDER BY captured_at DESC LIMIT ${limit}`,
    params
  )
  return rows.map(mapTransaction)
}

export async function todayStats(): Promise<{ total: number; count: number }> {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const rows = await query<{ total: number; count: number }>(
    `SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count
     FROM transactions
     WHERE captured_at >= ? AND status IN ('announced', 'linked', 'review')`,
    [start.getTime()]
  )
  return {
    total: Number(rows[0]?.total ?? 0),
    count: Number(rows[0]?.count ?? 0),
  }
}

export async function countReview(): Promise<number> {
  const rows = await query<{ total: number }>(
    "SELECT COUNT(*) AS total FROM transactions WHERE status = 'review'"
  )
  return Number(rows[0]?.total ?? 0)
}

export async function storageCounts(): Promise<{
  transactions: number
  qris: number
  sources: number
  charges: number
}> {
  const rows = await query<{
    transactions: number
    qris: number
    sources: number
    charges: number
  }>(`SELECT
      (SELECT COUNT(*) FROM transactions) AS transactions,
      (SELECT COUNT(*) FROM qris_profiles) AS qris,
      (SELECT COUNT(*) FROM notification_sources) AS sources,
      (SELECT COUNT(*) FROM qris_charges) AS charges`)
  return rows[0] ?? { transactions: 0, qris: 0, sources: 0, charges: 0 }
}

export interface SecurityRecord {
  pinHash: string | null
  pinSalt: string | null
  failedAttempts: number
  lockedUntil: number
}

export async function getSecurity(): Promise<SecurityRecord> {
  const rows = await query<{
    pin_hash: string | null
    pin_salt: string | null
    failed_attempts: number
    locked_until: number
  }>('SELECT * FROM security WHERE id = 1')

  const row = rows[0]
  return {
    pinHash: row?.pin_hash ?? null,
    pinSalt: row?.pin_salt ?? null,
    failedAttempts: Number(row?.failed_attempts ?? 0),
    lockedUntil: Number(row?.locked_until ?? 0),
  }
}

export async function savePin(hash: string, salt: string): Promise<void> {
  await run(
    `INSERT INTO security (id, pin_hash, pin_salt, failed_attempts, locked_until, updated_at)
     VALUES (1, ?, ?, 0, 0, ?)
     ON CONFLICT(id) DO UPDATE SET pin_hash = excluded.pin_hash,
       pin_salt = excluded.pin_salt,
       failed_attempts = 0,
       locked_until = 0,
       updated_at = excluded.updated_at`,
    [hash, salt, Date.now()]
  )
}

export async function clearPin(): Promise<void> {
  await run(
    "UPDATE security SET pin_hash = NULL, pin_salt = NULL, failed_attempts = 0, locked_until = 0, updated_at = ? WHERE id = 1",
    [Date.now()]
  )
}

export async function recordPinFailure(attempts: number, lockedUntil: number): Promise<void> {
  await run('UPDATE security SET failed_attempts = ?, locked_until = ?, updated_at = ? WHERE id = 1', [
    attempts,
    lockedUntil,
    Date.now(),
  ])
}

export async function exportBackup(): Promise<string> {
  const [settings, qris, charges, sources, transactions, security] = await Promise.all([
    query('SELECT * FROM settings'),
    query('SELECT * FROM qris_profiles'),
    query('SELECT * FROM qris_charges'),
    query('SELECT * FROM notification_sources'),
    query('SELECT * FROM transactions ORDER BY captured_at ASC'),
    query('SELECT * FROM security'),
  ])

  return JSON.stringify(
    {
      app: 'soundqr',
      version: 1,
      exportedAt: new Date().toISOString(),
      tables: { settings, qris_profiles: qris, qris_charges: charges, notification_sources: sources, transactions, security },
    },
    null,
    2
  )
}

export async function clearTransactions(): Promise<void> {
  await run('DELETE FROM transactions')
  await run('DELETE FROM qris_charges')
}

export const DB_TABLES = [
  'transactions',
  'qris_charges',
  'qris_profiles',
  'notification_sources',
  'settings',
  'security',
] as const
