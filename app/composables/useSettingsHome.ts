import { MonitorSmartphone, Moon, Sun } from '@lucide/vue'
import { openNotificationSettings } from '~/lib/native'

export function useSettingsHome() {
  const { settings, status, refreshStatus, setTheme, reviewCount } = useApp()
  const { primary, profiles, refresh } = useQris()
  const { hasPin, isUnlocked, ensureLoaded, lock } = useSecurity()

  const themes = [
    { id: 'system', label: 'Sistem', icon: MonitorSmartphone },
    { id: 'light', label: 'Terang', icon: Sun },
    { id: 'dark', label: 'Gelap', icon: Moon },
  ] as const

  async function init() {
    await Promise.all([refresh(), refreshStatus(), ensureLoaded()])
  }

  async function openAccess() {
    await openNotificationSettings()
  }

  function lockNow() {
    lock()
    navigateTo('/kasir')
  }

  return {
    settings,
    status,
    reviewCount,
    primary,
    profiles,
    hasPin,
    isUnlocked,
    themes,
    setTheme,
    init,
    openAccess,
    lockNow,
  }
}
