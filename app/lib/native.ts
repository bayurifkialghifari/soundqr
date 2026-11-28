import { Capacitor, registerPlugin } from '@capacitor/core'
import templates from '~~/shared/notification-templates.json'
import type { DeviceVoice, InstalledApp, NativeConfig, SystemStatus } from './types'

export interface SoundQrNativePlugin {
  getStatus(): Promise<SystemStatus>
  openNotificationSettings(): Promise<void>
  openAppSettings(): Promise<void>
  openBatterySettings(): Promise<void>
  openAutostartSettings(): Promise<void>
  rebindListener(): Promise<{ serviceConnected: boolean }>
  requestBatteryExemption(): Promise<{ granted: boolean }>
  listInstalledApps(): Promise<{ apps: InstalledApp[] }>
  listVoices(): Promise<{ voices: DeviceVoice[] }>
  syncConfig(options: { config: string; templates: string }): Promise<void>
  readSpool(): Promise<{ content: string; size: number }>
  clearSpool(): Promise<void>
  speak(options: {
    text: string
    speed: number
    pitch: number
    volume: number
    voice: string | null
    repeat: number
    chimeEnabled: boolean
    chimePath: string | null
    chimeVolume: number
  }): Promise<{ voice: string }>
  playChime(options: { path: string | null; volume: number }): Promise<void>
  pickSoundFile(): Promise<{ path: string; name: string }>
  clearSoundFile(): Promise<void>
  requestNotificationPermission(): Promise<void>
  postTestNotification(options: {
    title: string
    text: string
    template: string
  }): Promise<{ id: number }>
  stop(): Promise<void>
  setBrightness(options: { value: number }): Promise<void>
  getDeviceInfo(): Promise<{
    model: string
    manufacturer: string
    android: string
    appVersion: string
  }>
}

export const SoundQrNative = registerPlugin<SoundQrNativePlugin>('SoundQrNative')

export function isNative(): boolean {
  return Capacitor.isNativePlatform()
}

export function isAndroid(): boolean {
  return Capacitor.getPlatform() === 'android'
}

export async function getStatus(): Promise<SystemStatus> {
  if (!isAndroid()) {
    return {
      listenerEnabled: false,
      serviceConnected: false,
      batteryExempt: false,
      backgroundUnrestricted: null,
      autostartAllowed: null,
      oem: 'Web',
      batteryOptimized: false,
      notificationsEnabled: false,
      platform: 'web',
    }
  }

  try {
    return await SoundQrNative.getStatus()
  } catch {
    return {
      listenerEnabled: false,
      serviceConnected: false,
      batteryExempt: false,
      backgroundUnrestricted: null,
      autostartAllowed: null,
      oem: 'Android',
      batteryOptimized: false,
      notificationsEnabled: false,
      platform: 'android',
    }
  }
}

export async function syncNativeConfig(config: NativeConfig): Promise<void> {
  if (!isAndroid()) return
  try {
    await SoundQrNative.syncConfig({
      config: JSON.stringify(config),
      templates: JSON.stringify(templates),
    })
  } catch {
    // Listener keeps the last known config when a sync fails.
  }
}

export async function openNotificationSettings(): Promise<boolean> {
  if (!isAndroid()) return false
  try {
    await SoundQrNative.openNotificationSettings()
    return true
  } catch {
    return false
  }
}

export async function requestBatteryExemption(): Promise<boolean> {
  if (!isAndroid()) return false
  try {
    const result = await SoundQrNative.requestBatteryExemption()
    return result.granted
  } catch {
    return false
  }
}

export async function openBatterySettings(): Promise<boolean> {
  if (!isAndroid()) return false
  try {
    await SoundQrNative.openBatterySettings()
    return true
  } catch {
    return false
  }
}

export async function openAutostartSettings(): Promise<boolean> {
  if (!isAndroid()) return false
  try {
    await SoundQrNative.openAutostartSettings()
    return true
  } catch {
    return false
  }
}

export async function rebindListener(): Promise<boolean> {
  if (!isAndroid()) return false
  try {
    const result = await SoundQrNative.rebindListener()
    return result.serviceConnected
  } catch {
    return false
  }
}

export async function listVoices(): Promise<DeviceVoice[]> {
  if (!isAndroid()) return []
  try {
    const result = await SoundQrNative.listVoices()
    return result.voices ?? []
  } catch {
    return []
  }
}

export async function listInstalledApps(): Promise<InstalledApp[]> {
  if (!isAndroid()) return []
  try {
    const result = await SoundQrNative.listInstalledApps()
    return result.apps ?? []
  } catch {
    return []
  }
}

export async function readSpool(): Promise<string> {
  if (!isAndroid()) return ''
  try {
    const result = await SoundQrNative.readSpool()
    return result.content ?? ''
  } catch {
    return ''
  }
}

export async function clearSpool(): Promise<void> {
  if (!isAndroid()) return
  try {
    await SoundQrNative.clearSpool()
  } catch {
    // Nothing to clear.
  }
}

export async function playChime(path: string | null, volume: number): Promise<void> {
  if (!isAndroid()) return
  try {
    await SoundQrNative.playChime({ path, volume })
  } catch {
    // A missing chime must never block the announcement.
  }
}

export async function pickSoundFile(): Promise<{ path: string; name: string } | null> {
  if (!isAndroid()) return null
  try {
    return await SoundQrNative.pickSoundFile()
  } catch {
    return null
  }
}

export async function clearSoundFile(): Promise<void> {
  if (!isAndroid()) return
  try {
    await SoundQrNative.clearSoundFile()
  } catch {
    // The next pick replaces the file anyway.
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isAndroid()) return false
  try {
    await SoundQrNative.requestNotificationPermission()
    return true
  } catch {
    return false
  }
}

export async function postTestNotification(options: {
  title: string
  text: string
  template: string
}): Promise<boolean> {
  if (!isAndroid()) return false
  try {
    await SoundQrNative.postTestNotification(options)
    return true
  } catch {
    return false
  }
}
