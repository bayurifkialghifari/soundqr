import { toast } from 'vue-sonner'
import {
  cancelCharge as cancelChargeRecord,
  createCharge,
  deleteQris,
  listPendingCharges,
  listQris,
  saveQris,
  setPrimaryQris,
  updateQrisDetails,
} from '~/lib/db/repo'
import { parseQris } from '~/lib/qris/parse'
import { convertQris, type QrisFee } from '~/lib/qris/convert'
import type { QrisCharge, QrisProfile, QrisSource } from '~/lib/types'
import { uuid } from '~/lib/utils'

const profiles = ref<QrisProfile[]>([])
const pendingCharges = ref<QrisCharge[]>([])
const loading = ref(false)

const primary = computed(() => profiles.value.find((profile) => profile.isPrimary) ?? profiles.value[0] ?? null)

async function refresh(): Promise<void> {
  loading.value = true
  try {
    const [rows, charges] = await Promise.all([listQris(), listPendingCharges()])
    profiles.value = rows
    pendingCharges.value = charges
  } catch {
    // Keep the last snapshot when the database is not ready yet.
  } finally {
    loading.value = false
  }
}

interface AddOptions {
  label?: string
  makePrimary?: boolean
  source?: QrisSource
  merchantName?: string
  merchantCity?: string
}

async function addFromPayload(payload: string, options: AddOptions = {}): Promise<QrisProfile> {
  const parsed = parseQris(payload)
  if (!parsed.valid) {
    throw new Error(parsed.errors[0] ?? 'QRIS tidak valid.')
  }

  const duplicate = profiles.value.find((profile) => profile.payloadStatic === parsed.payload)
  if (duplicate) {
    throw new Error(`QRIS ini sudah tersimpan sebagai "${duplicate.label}".`)
  }

  const now = Date.now()
  const profile: QrisProfile = {
    id: uuid(),
    label: options.label?.trim() || parsed.merchantName || 'QRIS saya',
    merchantName: options.merchantName?.trim() || parsed.merchantName,
    merchantCity: options.merchantCity?.trim() || parsed.merchantCity,
    nmid: parsed.nmid,
    provider: parsed.provider,
    payloadStatic: parsed.payload,
    isPrimary: options.makePrimary ?? profiles.value.length === 0,
    source: options.source ?? 'paste',
    createdAt: now,
    updatedAt: now,
  }

  await saveQris(profile)
  await refresh()
  return profile
}

async function remove(id: string): Promise<void> {
  await deleteQris(id)
  await refresh()
}

async function makePrimary(id: string): Promise<void> {
  await setPrimaryQris(id)
  await refresh()
}

async function updateDetails(
  id: string,
  values: { label?: string; merchantName?: string; merchantCity?: string }
): Promise<void> {
  await updateQrisDetails(id, values)
  await refresh()
}

interface ChargeOptions {
  amount: number
  fee?: QrisFee | null
  expiresMin?: number
  qrisId?: string | null
}

async function createDynamicCharge(options: ChargeOptions): Promise<QrisCharge> {
  const profile = options.qrisId
    ? profiles.value.find((item) => item.id === options.qrisId) ?? primary.value
    : primary.value

  if (!profile) throw new Error('Belum ada QRIS utama. Tambahkan QRIS dulu di Setelan.')

  const result = convertQris(profile.payloadStatic, {
    amount: options.amount,
    fee: options.fee ?? null,
  })

  const expiresMin = options.expiresMin ?? 30
  const charge: QrisCharge = {
    id: uuid(),
    qrisId: profile.id,
    amount: result.amount,
    feeType: options.fee?.type ?? 'none',
    feeValue: options.fee?.value ?? 0,
    payloadDynamic: result.payload,
    status: 'pending',
    createdAt: Date.now(),
    expiresAt: expiresMin > 0 ? Date.now() + expiresMin * 60_000 : null,
    paidTxId: null,
  }

  await createCharge(charge)
  pendingCharges.value = [charge, ...pendingCharges.value]
  return charge
}

async function cancelCharge(id: string): Promise<void> {
  await cancelChargeRecord(id)
  pendingCharges.value = pendingCharges.value.filter((charge) => charge.id !== id)
}

function chargeById(id: string): QrisCharge | null {
  return pendingCharges.value.find((charge) => charge.id === id) ?? null
}

async function quickDemo(): Promise<QrisProfile> {
  const { buildDemoQris } = await import('~/lib/qris/parse')
  const profile = await addFromPayload(buildDemoQris(), {
    label: 'Warung Kopi Demo',
    source: 'demo',
    makePrimary: profiles.value.length === 0,
  })
  toast.success('QRIS demo ditambahkan')
  return profile
}

export function useQris() {
  return {
    profiles,
    primary,
    pendingCharges,
    loading,
    refresh,
    addFromPayload,
    remove,
    makePrimary,
    updateDetails,
    createDynamicCharge,
    cancelCharge,
    chargeById,
    quickDemo,
  }
}
