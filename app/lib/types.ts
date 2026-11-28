export type QrisSource = 'upload' | 'paste' | 'demo'

export interface QrisProfile {
  id: string
  label: string
  merchantName: string
  merchantCity: string
  nmid: string
  provider: string
  payloadStatic: string
  isPrimary: boolean
  source: QrisSource
  createdAt: number
  updatedAt: number
}

export type ChargeStatus = 'pending' | 'paid' | 'expired' | 'canceled'

export interface QrisCharge {
  id: string
  qrisId: string | null
  amount: number
  feeType: 'none' | 'fixed' | 'percentage'
  feeValue: number
  payloadDynamic: string
  status: ChargeStatus
  createdAt: number
  expiresAt: number | null
  paidTxId: string | null
}

export interface NotificationSource {
  package: string
  label: string
  enabled: boolean
  templateId: string | null
  custom: CustomRule | null
  icon: string | null
  createdAt: number
  updatedAt: number
}

export interface CustomRule {
  triggers: string[]
  excludes: string[]
  senderPatterns: string[]
  amountPattern?: string
}

export type TransactionStatus = 'announced' | 'review' | 'ignored' | 'linked'

export interface Transaction {
  id: string
  sourcePackage: string
  sourceLabel: string
  amount: number
  sender: string | null
  kind: string
  confidence: number
  status: TransactionStatus
  qrisId: string | null
  chargeId: string | null
  rawTitle: string
  rawText: string
  notificationKey: string | null
  postedAt: number
  capturedAt: number
  spokenAt: number | null
  ttsText: string | null
  dedupeHash: string
}

export interface ChimeSettings {
  enabled: boolean
  /** Native file path or, on web, a data URL. Null means the built-in chime. */
  path: string | null
  name: string | null
  volume: number
}

export interface TtsSettings {
  /** TTS voice name from the device. Null uses the engine default for Indonesian. */
  voice: string | null
  speed: number
  pitch: number
  volume: number
  template: string
  withRupiah: boolean
  repeat: number
  chime: ChimeSettings
}

export type Sensitivity = 'strict' | 'normal'

export interface AppSettings {
  onboardingDone: boolean
  theme: 'system' | 'light' | 'dark'
  tts: TtsSettings
  sensitivity: Sensitivity
  dedupeWindowSec: number
  reviewLowConfidence: boolean
  pinEnabled: boolean
  captureEnabled: boolean
  captureUntil: number | null
}

export interface NotificationInput {
  package: string
  templateId?: string | null
  custom?: CustomRule | null
  title: string
  text: string
  bigText?: string
  subText?: string
  postedAt?: number
  notificationKey?: string | null
}

export interface ParsedNotification {
  matched: boolean
  amount: number | null
  sender: string | null
  confidence: number
  reason: string
  kind: string
  direction: 'in' | 'out' | 'unknown'
  text: string
}

export interface NativeConfig {
  sources: Array<{
    package: string
    label: string
    enabled: boolean
    templateId: string | null
    custom: CustomRule | null
  }>
  tts: TtsSettings
  sensitivity: Sensitivity
  dedupeWindowSec: number
  reviewLowConfidence: boolean
  captureEnabled: boolean
  captureUntil: number | null
}

export interface SystemStatus {
  listenerEnabled: boolean
  serviceConnected: boolean
  /** AOSP Doze whitelist: true when the app may run outside battery optimization. */
  batteryExempt: boolean
  /** OEM battery saver. null when the device does not expose a readable switch. */
  backgroundUnrestricted: boolean | null
  /** OEM autostart switch. null when the device does not expose a readable switch. */
  autostartAllowed: boolean | null
  /** Short OEM name, e.g. "MIUI" or "Samsung". */
  oem: string
  /** True only when every readable battery check passes. */
  batteryOptimized: boolean
  notificationsEnabled: boolean
  platform: 'web' | 'android'
}

export interface DeviceVoice {
  name: string
  locale: string
  quality: number
  latency: number
}

export interface InstalledApp {
  package: string
  label: string
  icon: string | null
}
