export const DB_NAME = 'soundqr'
export const DB_VERSION = 1

export const MIGRATIONS: string[] = [
  `
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS qris_profiles (
    id TEXT PRIMARY KEY NOT NULL,
    label TEXT NOT NULL,
    merchant_name TEXT NOT NULL DEFAULT '',
    merchant_city TEXT NOT NULL DEFAULT '',
    nmid TEXT NOT NULL DEFAULT '',
    provider TEXT NOT NULL DEFAULT '',
    payload_static TEXT NOT NULL,
    is_primary INTEGER NOT NULL DEFAULT 0,
    source TEXT NOT NULL DEFAULT 'upload',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS qris_charges (
    id TEXT PRIMARY KEY NOT NULL,
    qris_id TEXT,
    amount INTEGER NOT NULL,
    fee_type TEXT NOT NULL DEFAULT 'none',
    fee_value REAL NOT NULL DEFAULT 0,
    payload_dynamic TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at INTEGER NOT NULL,
    expires_at INTEGER,
    paid_tx_id TEXT
  );

  CREATE TABLE IF NOT EXISTS notification_sources (
    package TEXT PRIMARY KEY NOT NULL,
    label TEXT NOT NULL,
    enabled INTEGER NOT NULL DEFAULT 0,
    template_id TEXT,
    custom_json TEXT,
    icon TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY NOT NULL,
    source_package TEXT NOT NULL,
    source_label TEXT NOT NULL,
    amount INTEGER NOT NULL,
    sender TEXT,
    kind TEXT NOT NULL DEFAULT 'unknown',
    confidence INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'announced',
    qris_id TEXT,
    charge_id TEXT,
    raw_title TEXT NOT NULL DEFAULT '',
    raw_text TEXT NOT NULL DEFAULT '',
    notification_key TEXT,
    posted_at INTEGER NOT NULL,
    captured_at INTEGER NOT NULL,
    spoken_at INTEGER,
    tts_text TEXT,
    dedupe_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS security (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    pin_hash TEXT,
    pin_salt TEXT,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_dedupe ON transactions(dedupe_hash);
  CREATE INDEX IF NOT EXISTS idx_transactions_captured ON transactions(captured_at DESC);
  CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
  CREATE INDEX IF NOT EXISTS idx_charges_status ON qris_charges(status, created_at DESC);
  CREATE UNIQUE INDEX IF NOT EXISTS idx_qris_primary ON qris_profiles(is_primary) WHERE is_primary = 1;
  `,
]
