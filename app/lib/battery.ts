import type { SystemStatus } from './types'

export type BatteryTone = 'paid' | 'review' | 'neutral'

export interface BatteryState {
  tone: BatteryTone
  label: string
  hint: string
  needsAction: boolean
}

/**
 * Only the AOSP Doze whitelist can be read through public APIs. Every OEM
 * (Samsung, Xiaomi, Pixel, ...) adds its own battery switch on top, and those
 * are not readable, so the app never claims a device is restricted: it reports
 * the exemption it can verify and points the user at the system screen.
 */
export function batteryState(status: SystemStatus): BatteryState {
  if (status.platform !== 'android') {
    return {
      tone: 'neutral',
      label: 'Android',
      hint: 'Pengaturan baterai hanya ada di Android.',
      needsAction: false,
    }
  }

  if (!status.batteryExempt) {
    return {
      tone: 'review',
      label: 'Atur',
      hint: 'Atur batas baterai aplikasi agar SoundQR tidak tidur.',
      needsAction: true,
    }
  }

  return {
    tone: 'paid',
    label: 'Siap',
    hint: 'Optimasi baterai dilewati.',
    needsAction: false,
  }
}
