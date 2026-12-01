import { toast } from 'vue-sonner'
import { DEFAULT_SETTINGS, countReview, loadSettings, saveSettings as persistSettings, todayStats } from '~/lib/db/repo'
import { getStatus, rebindListener, syncNativeConfig } from '~/lib/native'
import type { AppSettings, SystemStatus } from '~/lib/types'

const settings = ref<AppSettings>(structuredClone(DEFAULT_SETTINGS))
const status = ref<SystemStatus>({
  listenerEnabled: false,
  serviceConnected: false,
  batteryExempt: false,
  batteryOptimized: false,
  notificationsEnabled: false,
  platform: 'web',
})
const today = ref({ total: 0, count: 0 })
const reviewCount = ref(0)
const booting = ref(false)
const booted = ref(false)
const dbError = ref<string | null>(null)

let bootPromise: Promise<void> | null = null

function deepMergeSettings(patch: Partial<AppSettings>): AppSettings {
  return {
    ...settings.value,
    ...patch,
    tts: {
      ...settings.value.tts,
      ...(patch.tts ?? {}),
      chime: {
        ...settings.value.tts.chime,
        ...(patch.tts?.chime ?? {}),
      },
    },
  }
}

function applyTheme(theme: AppSettings['theme']) {
  if (typeof document === 'undefined') return
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  const dark = theme === 'dark' || (theme === 'system' && prefersDark)
  document.documentElement.classList.toggle('dark', dark)
  const meta = document.querySelector('meta[name="theme-color"]')
  meta?.setAttribute('content', dark ? '#0a1120' : '#eef1f6')
}

async function refreshSummary() {
  try {
    const [stats, review] = await Promise.all([todayStats(), countReview()])
    today.value = stats
    reviewCount.value = review
  } catch {
    // Summary is best-effort; the cashier screen still works without it.
  }
}

async function refreshStatus() {
  try {
    status.value = await getStatus()
  } catch {
    status.value = {
      listenerEnabled: false,
      serviceConnected: false,
      batteryExempt: false,
      batteryOptimized: false,
      notificationsEnabled: false,
      platform: 'web',
    }
  }
}

async function pushNativeConfig() {
  try {
    const { listSources } = await import('~/lib/db/repo')
    const sources = await listSources()
    await syncNativeConfig(
      {
        sources: sources.map((source) => ({
          package: source.package,
          label: source.label,
          enabled: source.enabled,
          templateId: source.templateId,
          custom: source.custom,
        })),
        tts: settings.value.tts,
        sensitivity: settings.value.sensitivity,
        dedupeWindowSec: settings.value.dedupeWindowSec,
        reviewLowConfidence: settings.value.reviewLowConfidence,
        captureEnabled: settings.value.captureEnabled,
        captureUntil: settings.value.captureUntil,
      }
    )
  } catch {
    // Native config is only needed on Android.
  }
}

async function boot(): Promise<void> {
  if (booted.value) return
  if (bootPromise) return bootPromise

  booting.value = true
  bootPromise = (async () => {
    try {
      const stored = await loadSettings()
      settings.value = stored
      applyTheme(stored.theme)
      await refreshSummary()
      await refreshStatus()
      // A cold start does not fire appStateChange, so repair a listener that
      // the system unbound while the app was closed.
      if (status.value.listenerEnabled && !status.value.serviceConnected) {
        await rebindListener()
        await refreshStatus()
      }
      await pushNativeConfig()
      booted.value = true
    } catch (error) {
      dbError.value = error instanceof Error ? error.message : 'Gagal membuka basis data.'
      console.error('[soundqr] database boot failed', error)
      applyTheme('system')
      toast.error('Basis data gagal dibuka', {
        description: 'Coba muat ulang aplikasi. Data lama tidak dihapus.',
      })
    } finally {
      booting.value = false
    }
  })()

  return bootPromise
}

async function updateSettings(patch: Partial<AppSettings>, options: { silent?: boolean } = {}) {
  const next = deepMergeSettings(patch)
  settings.value = next
  applyTheme(next.theme)
  await persistSettings(next)
  await pushNativeConfig()
  if (!options.silent) await refreshSummary()
}

async function setTheme(theme: AppSettings['theme']) {
  await updateSettings({ theme }, { silent: true })
}

async function completeOnboarding() {
  await updateSettings({ onboardingDone: true }, { silent: true })
}

export function useApp() {
  return {
    settings,
    status,
    today,
    reviewCount,
    booting,
    booted,
    dbError,
    boot,
    updateSettings,
    setTheme,
    refreshSummary,
    refreshStatus,
    pushNativeConfig,
    completeOnboarding,
    applyTheme,
  }
}
