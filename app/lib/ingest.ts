import { withTransaction } from './db/database'
import {
  findSameNotification,
  getPendingChargeByAmount,
  getSource,
  getTransactionByHash,
  insertTransaction,
  loadSettings,
  mapTransaction,
} from './db/repo'
import { eventHash } from './notif/hash'
import { autoAnnounceThreshold, parseNotification, shouldAnnounce } from './notif/parser'
import { getGenericTemplate, findTemplateForPackage } from './notif/templates'
import { buildSpeechText } from './tts/terbilang'
import type {
  AppSettings,
  NotificationInput,
  ParsedNotification,
  QrisCharge,
  Transaction,
  TransactionStatus,
} from './types'

export interface IngestPayload {
  app_name?: string
  package?: string
  notification_title?: string
  notification_text?: string
  notification_big_text?: string
  timestamp_ms?: number
  notification_key?: string | null
}

export interface NativeEvent {
  id?: string
  package: string
  source_label: string
  amount: number
  sender?: string | null
  kind?: string
  confidence: number
  status: TransactionStatus
  raw_title: string
  raw_text: string
  posted_at: number
  captured_at: number
  spoken_at?: number | null
  tts_text?: string | null
  notification_key?: string | null
  dedupe_hash: string
}

export interface IngestResult {
  stored: boolean
  duplicate: boolean
  transaction: Transaction | null
  parsed: ParsedNotification | null
  decision: 'announce' | 'review' | 'ignore' | 'linked'
  ttsText: string | null
  matchedCharge: QrisCharge | null
  message: string
}

export interface IngestOptions {
  settings?: AppSettings
  alreadySpoken?: boolean
  forceStatus?: TransactionStatus
}

function resolvePackage(payload: IngestPayload): string {
  if (payload.package?.trim()) return payload.package.trim()
  if (payload.app_name?.includes('.')) return payload.app_name.trim()
  return (payload.app_name ?? 'unknown').trim().toLowerCase().replace(/\s+/g, '.')
}

export async function ingestNotification(
  payload: IngestPayload,
  options: IngestOptions = {}
): Promise<IngestResult> {
  const settings = options.settings ?? (await loadSettings())
  const packageName = resolvePackage(payload)
  const source = await getSource(packageName)
  const template = source?.templateId
    ? null
    : findTemplateForPackage(packageName)
  const templateId = source?.templateId ?? template?.id ?? 'generic'
  const sourceLabel =
    source?.label ??
    template?.label ??
    getGenericTemplate().label ??
    payload.app_name ??
    packageName

  const input: NotificationInput = {
    package: packageName,
    templateId,
    custom: source?.custom ?? null,
    title: payload.notification_title ?? '',
    text: payload.notification_text ?? '',
    bigText: payload.notification_big_text,
    postedAt: payload.timestamp_ms ?? Date.now(),
    notificationKey: payload.notification_key ?? null,
  }

  const parsed = parseNotification(input, settings.sensitivity)
  const decision = shouldAnnounce(parsed, settings.sensitivity, settings.reviewLowConfidence)
  const capturedAt = Date.now()
  const postedAt = payload.timestamp_ms ?? capturedAt

  if (parsed.amount == null) {
    return {
      stored: false,
      duplicate: false,
      transaction: null,
      parsed,
      decision: 'ignore',
      ttsText: null,
      matchedCharge: null,
      message: 'Nominal pembayaran tidak ditemukan dalam notifikasi.',
    }
  }

  if (decision === 'ignore' && !options.forceStatus) {
    return {
      stored: false,
      duplicate: false,
      transaction: null,
      parsed,
      decision: 'ignore',
      ttsText: null,
      matchedCharge: null,
      message: 'Notifikasi diabaikan karena keyakinan rendah.',
    }
  }

  // The hash covers the notification identity, not a time bucket: two real
  // payments of the same amount must both be stored, while a replay of the
  // same notification is still recognised.
  const hash = eventHash(
    packageName,
    parsed.amount,
    parsed.text,
    payload.notification_key ?? input.notificationKey,
    postedAt
  )
  const existing = await getTransactionByHash(hash)

  if (existing) {
    return {
      stored: false,
      duplicate: true,
      transaction: existing,
      parsed,
      decision: 'ignore',
      ttsText: null,
      matchedCharge: null,
      message: 'Notifikasi yang sama sudah tercatat.',
    }
  }

  const status: TransactionStatus =
    options.forceStatus ??
    (decision === 'announce' ? 'announced' : decision === 'review' ? 'review' : 'ignored')

  const ttsText = buildSpeechText(settings.tts.template, {
    amount: parsed.amount,
    source: sourceLabel,
    sender: parsed.sender,
    withRupiah: settings.tts.withRupiah,
  })

  const charge = decision === 'announce' ? await getPendingChargeByAmount(parsed.amount, capturedAt) : null

  const transaction: Transaction = {
    id: crypto.randomUUID(),
    sourcePackage: packageName,
    sourceLabel,
    amount: parsed.amount,
    sender: parsed.sender,
    kind: parsed.kind,
    confidence: parsed.confidence,
    status: charge ? 'linked' : status,
    qrisId: charge?.qrisId ?? null,
    chargeId: charge?.id ?? null,
    rawTitle: payload.notification_title ?? '',
    rawText: parsed.text,
    notificationKey: payload.notification_key ?? null,
    postedAt,
    capturedAt,
    spokenAt: options.alreadySpoken ? capturedAt : null,
    ttsText,
    dedupeHash: hash,
  }

  await withTransaction(async (connection) => {
    if (charge) {
      const fresh = await connection.query(
        "SELECT status FROM qris_charges WHERE id = ? AND status = 'pending'",
        [charge.id]
      )
      if (fresh.values && fresh.values.length > 0) {
        await connection.run(
          "UPDATE qris_charges SET status = 'paid', paid_tx_id = ? WHERE id = ?",
          [transaction.id, charge.id]
        )
        transaction.status = 'linked'
      } else {
        transaction.status = status
        transaction.chargeId = null
        transaction.qrisId = null
      }
    }

    await connection.run(
      `INSERT INTO transactions
        (id, source_package, source_label, amount, sender, kind, confidence, status,
         qris_id, charge_id, raw_title, raw_text, notification_key, posted_at, captured_at,
         spoken_at, tts_text, dedupe_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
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
    )
  })

  return {
    stored: true,
    duplicate: false,
    transaction,
    parsed,
    decision: charge ? 'linked' : decision,
    ttsText,
    matchedCharge: charge,
    message: charge
      ? `Pembayaran Rp${parsed.amount.toLocaleString('id-ID')} cocok dengan QRIS dinamis.`
      : decision === 'announce'
        ? 'Pembayaran diterima.'
        : 'Notifikasi masuk ke antrean tinjauan.',
  }
}

export async function ingestNativeEvent(event: NativeEvent): Promise<IngestResult> {
  if (!Number.isFinite(event.amount) || event.amount < 1) {
    return {
      stored: false,
      duplicate: false,
      transaction: null,
      parsed: null,
      decision: 'ignore',
      ttsText: null,
      matchedCharge: null,
      message: 'Event rekam tanpa nominal tidak disimpan.',
    }
  }

  let existing = await getTransactionByHash(event.dedupe_hash)
  if (!existing) {
    // Older releases hashed only package + amount + text, so a notification
    // replayed after the update can still be recognised by its identity.
    existing = await findSameNotification(
      event.package,
      event.amount,
      event.raw_text,
      event.notification_key ?? null,
      event.posted_at
    )
  }
  if (existing) {
    return {
      stored: false,
      duplicate: true,
      transaction: existing,
      parsed: null,
      decision: 'ignore',
      ttsText: null,
      matchedCharge: null,
      message: 'Event native sudah pernah diimpor.',
    }
  }

  const charge =
    event.status === 'announced' ? await getPendingChargeByAmount(event.amount, event.captured_at) : null

  const transaction: Transaction = {
    id: event.id || crypto.randomUUID(),
    sourcePackage: event.package,
    sourceLabel: event.source_label,
    amount: event.amount,
    sender: event.sender ?? null,
    kind: event.kind ?? 'unknown',
    confidence: event.confidence,
    status: charge ? 'linked' : event.status,
    qrisId: charge?.qrisId ?? null,
    chargeId: charge?.id ?? null,
    rawTitle: event.raw_title,
    rawText: event.raw_text,
    notificationKey: event.notification_key ?? null,
    postedAt: event.posted_at,
    capturedAt: event.captured_at,
    spokenAt: event.spoken_at ?? null,
    ttsText: event.tts_text ?? null,
    dedupeHash: event.dedupe_hash,
  }

  await withTransaction(async (connection) => {
    if (charge) {
      await connection.run("UPDATE qris_charges SET status = 'paid', paid_tx_id = ? WHERE id = ?", [
        transaction.id,
        charge.id,
      ])
    }
    await connection.run(
      `INSERT INTO transactions
        (id, source_package, source_label, amount, sender, kind, confidence, status,
         qris_id, charge_id, raw_title, raw_text, notification_key, posted_at, captured_at,
         spoken_at, tts_text, dedupe_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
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
    )
  })

  return {
    stored: true,
    duplicate: false,
    transaction,
    parsed: null,
    decision: charge ? 'linked' : event.status === 'announced' ? 'announce' : 'review',
    ttsText: event.tts_text ?? null,
    matchedCharge: charge,
    message: charge ? 'QRIS dinamis cocok dan ditandai lunas.' : 'Event native tersimpan.',
  }
}

export async function ingestManyNativeEvents(events: NativeEvent[]): Promise<IngestResult[]> {
  const results: IngestResult[] = []
  for (const event of events) {
    try {
      results.push(await ingestNativeEvent(event))
    } catch (error) {
      results.push({
        stored: false,
        duplicate: false,
        transaction: null,
        parsed: null,
        decision: 'ignore',
        ttsText: null,
        matchedCharge: null,
        message: error instanceof Error ? error.message : 'Gagal mengimpor event native.',
      })
    }
  }
  return results
}

export { autoAnnounceThreshold, mapTransaction }
