import {
  clearPin as clearPinRecord,
  getSecurity,
  recordPinFailure,
  savePin as savePinRecord,
} from '~/lib/db/repo'

const hasPin = ref(false)
const isUnlocked = ref(false)
const loaded = ref(false)
const attempts = ref(0)
const lockedUntil = ref(0)

const SESSION_KEY = 'soundqr:unlocked'
const MAX_ATTEMPTS = 5
const LOCK_MS = 30_000

function readSession(): boolean {
  if (typeof sessionStorage === 'undefined') return false
  return sessionStorage.getItem(SESSION_KEY) === '1'
}

function writeSession(value: boolean) {
  if (typeof sessionStorage === 'undefined') return
  if (value) sessionStorage.setItem(SESSION_KEY, '1')
  else sessionStorage.removeItem(SESSION_KEY)
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function fallbackHash(value: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return `fnv-${(hash >>> 0).toString(16)}`
}

async function hashPin(pin: string, salt: string): Promise<string> {
  const value = `${salt}:${pin}`
  if (typeof crypto === 'undefined' || !crypto.subtle) return fallbackHash(value)

  try {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', encoder.encode(value), 'PBKDF2', false, [
      'deriveBits',
    ])
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: encoder.encode(salt),
        iterations: 60_000,
        hash: 'SHA-256',
      },
      key,
      256
    )
    return `pbkdf2-${toHex(bits)}`
  } catch {
    return fallbackHash(value)
  }
}

function randomSalt(): string {
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const bytes = new Uint8Array(16)
    crypto.getRandomValues(bytes)
    return Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`
}

async function ensureLoaded(): Promise<void> {
  if (loaded.value) return
  try {
    const record = await getSecurity()
    hasPin.value = Boolean(record.pinHash && record.pinSalt)
    attempts.value = record.failedAttempts
    lockedUntil.value = record.lockedUntil
    isUnlocked.value = !hasPin.value || readSession()
  } catch {
    hasPin.value = false
    isUnlocked.value = true
  } finally {
    loaded.value = true
  }
}

async function setPin(pin: string): Promise<void> {
  const salt = randomSalt()
  const hash = await hashPin(pin, salt)
  await savePinRecord(hash, salt)
  hasPin.value = true
  attempts.value = 0
  lockedUntil.value = 0
  isUnlocked.value = true
  writeSession(true)
}

async function verifyPin(pin: string): Promise<{ ok: boolean; message?: string; waitMs?: number }> {
  await ensureLoaded()
  const now = Date.now()

  if (lockedUntil.value > now) {
    return {
      ok: false,
      message: 'Terlalu banyak percobaan.',
      waitMs: lockedUntil.value - now,
    }
  }

  const record = await getSecurity()
  if (!record.pinHash || !record.pinSalt) {
    hasPin.value = false
    isUnlocked.value = true
    return { ok: true }
  }

  const hash = await hashPin(pin, record.pinSalt)
  if (hash === record.pinHash) {
    attempts.value = 0
    lockedUntil.value = 0
    isUnlocked.value = true
    writeSession(true)
    await recordPinFailure(0, 0)
    return { ok: true }
  }

  const nextAttempts = attempts.value + 1
  attempts.value = nextAttempts
  if (nextAttempts >= MAX_ATTEMPTS) {
    lockedUntil.value = now + LOCK_MS
    attempts.value = 0
    await recordPinFailure(0, lockedUntil.value)
    return { ok: false, message: 'Terkunci 30 detik.', waitMs: LOCK_MS }
  }

  await recordPinFailure(nextAttempts, 0)
  return {
    ok: false,
    message: `PIN salah. Sisa ${MAX_ATTEMPTS - nextAttempts} percobaan.`,
  }
}

function lock(): void {
  if (!hasPin.value) return
  isUnlocked.value = false
  writeSession(false)
}

async function removePin(): Promise<void> {
  await clearPinRecord()
  hasPin.value = false
  isUnlocked.value = true
  writeSession(true)
}

export function useSecurity() {
  return {
    hasPin,
    isUnlocked,
    loaded,
    attempts,
    lockedUntil,
    ensureLoaded,
    setPin,
    verifyPin,
    lock,
    removePin,
  }
}
