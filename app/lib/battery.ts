import type { SystemStatus } from './types'

export type BatteryTone = 'paid' | 'review' | 'neutral'

export interface BatteryState {
  tone: BatteryTone
  label: string
  hint: string
  needsAction: boolean
}

/**
 * The AOSP Doze whitelist and the OEM battery switch are different things.
 * MIUI can keep the app frozen even when Doze is already exempt, so never show
 * "Siap" while an OEM switch is unknown or blocked.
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
      hint: 'Kecualikan SoundQR dari optimasi baterai.',
      needsAction: true,
    }
  }

  if (status.backgroundUnrestricted === false) {
    return {
      tone: 'review',
      label: 'Dibatasi',
      hint: `${status.oem} masih membatasi proses latar belakang.`,
      needsAction: true,
    }
  }

  if (status.autostartAllowed === false) {
    return {
      tone: 'review',
      label: 'Autostart mati',
      hint: 'Izinkan autostart agar listener hidup lagi setelah ditutup sistem.',
      needsAction: true,
    }
  }

  if (status.backgroundUnrestricted === null || status.autostartAllowed === null) {
    return {
      tone: 'neutral',
      label: 'Periksa',
      hint: `Cek manual di pengaturan baterai ${status.oem}.`,
      needsAction: true,
    }
  }

  return {
    tone: 'paid',
    label: 'Siap',
    hint: 'Tidak dibatasi sistem.',
    needsAction: false,
  }
}
