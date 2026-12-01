import { toast } from 'vue-sonner'
import { listSources, setSourceEnabled, upsertSource } from '~/lib/db/repo'
import {
  TEMPLATES,
  findTemplateForPackage,
  getGenericTemplate,
  getTemplate,
  templateToCustomRule,
} from '~/lib/notif/templates'
import {
  isAndroid,
  listInstalledApps,
  openNotificationSettings,
  rebindListener,
} from '~/lib/native'
import type { CustomRule, InstalledApp, NotificationSource } from '~/lib/types'

export function useNotificationSources() {
  const { settings, status, refreshStatus, updateSettings, pushNativeConfig } = useApp()
  const { show: showBatterySheet } = useBatteryAccess()

  const sources = ref<NotificationSource[]>([])
  const apps = ref<InstalledApp[]>([])
  const loading = ref(false)
  const repairing = ref(false)
  const addOpen = ref(false)
  const editorOpen = ref(false)
  const appSearch = ref('')
  const manualPackage = ref('')
  const manualLabel = ref('')
  const editing = ref<NotificationSource | null>(null)
  const now = ref(Date.now())

  const draft = reactive({
    templateId: 'generic',
    triggers: '',
    excludes: '',
    senders: '',
    amountPattern: '',
  })

  let timer: ReturnType<typeof setInterval> | null = null

  const enabledCount = computed(() => sources.value.filter((source) => source.enabled).length)

  const captureActive = computed(
    () => settings.value.captureEnabled && (settings.value.captureUntil ?? 0) > now.value
  )

  const captureRemaining = computed(() => {
    if (!captureActive.value) return ''
    const seconds = Math.max(0, Math.floor(((settings.value.captureUntil ?? 0) - now.value) / 1000))
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  })

  const searchResults = computed(() => {
    const query = appSearch.value.trim().toLowerCase()
    const known = new Set(sources.value.map((source) => source.package))
    return apps.value
      .filter((app) => !known.has(app.package))
      .filter(
        (app) =>
          !query ||
          app.label.toLowerCase().includes(query) ||
          app.package.toLowerCase().includes(query)
      )
      .slice(0, 60)
  })

  async function load() {
    loading.value = true
    try {
      sources.value = await listSources()
      apps.value = await listInstalledApps()
      await refreshStatus()
    } finally {
      loading.value = false
    }
  }

  async function init() {
    await load()
    timer = setInterval(() => {
      now.value = Date.now()
      if (
        settings.value.captureUntil &&
        settings.value.captureUntil <= now.value &&
        settings.value.captureEnabled
      ) {
        void updateSettings({ captureEnabled: false, captureUntil: null })
      }
    }, 1_000)
  }

  function dispose() {
    if (timer) clearInterval(timer)
    timer = null
  }

  async function toggleSource(source: NotificationSource, value: boolean) {
    source.enabled = value
    await setSourceEnabled(source.package, value)
    await pushNativeConfig()
    if (value) toast.success(`${source.label} dipantau`)
  }

  function openEditor(source: NotificationSource) {
    editing.value = source
    const base =
      source.custom ??
      templateToCustomRule(
        getTemplate(source.templateId) ?? findTemplateForPackage(source.package) ?? getGenericTemplate()
      )

    draft.templateId = source.templateId ?? 'generic'
    draft.triggers = base.triggers.join(', ')
    draft.excludes = base.excludes.join(', ')
    draft.senders = base.senderPatterns.join('\n')
    draft.amountPattern = base.amountPattern ?? ''
    editorOpen.value = true
  }

  function loadPreset(templateId: string) {
    draft.templateId = templateId
    const template = getTemplate(templateId) ?? getGenericTemplate()
    const rule = templateToCustomRule(template)
    draft.triggers = rule.triggers.join(', ')
    draft.excludes = rule.excludes.join(', ')
    draft.senders = rule.senderPatterns.join('\n')
    draft.amountPattern = rule.amountPattern ?? ''
  }

  function splitList(value: string): string[] {
    return value
      .split(/[,\n]/)
      .map((item) => item.trim())
      .filter(Boolean)
  }

  async function saveEditor() {
    if (!editing.value) return

    const custom: CustomRule = {
      triggers: splitList(draft.triggers),
      excludes: splitList(draft.excludes),
      senderPatterns: draft.senders
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
      amountPattern: draft.amountPattern.trim() || undefined,
    }

    if (custom.amountPattern) {
      try {
        new RegExp(custom.amountPattern, 'i')
      } catch {
        toast.error('Pola nominal bukan regex yang valid.')
        return
      }
    }

    await upsertSource({ ...editing.value, templateId: draft.templateId, custom })
    await load()
    await pushNativeConfig()
    editorOpen.value = false
    toast.success('Template disimpan')
  }

  async function addSource(packageName: string, label: string) {
    const trimmed = packageName.trim()
    if (!trimmed) {
      toast.error('Nama paket wajib diisi.')
      return
    }

    const templateId = findTemplateForPackage(trimmed)?.id ?? 'generic'
    const stamp = Date.now()
    await upsertSource({
      package: trimmed,
      label: label.trim() || trimmed,
      enabled: true,
      templateId,
      custom: null,
      icon: null,
      createdAt: stamp,
      updatedAt: stamp,
    })

    manualPackage.value = ''
    manualLabel.value = ''
    addOpen.value = false
    await load()
    await pushNativeConfig()
    toast.success('Aplikasi ditambahkan')
  }

  async function addInstalled(app: InstalledApp) {
    await addSource(app.package, app.label)
  }

  async function changeSensitivity(value: 'strict' | 'normal') {
    await updateSettings({ sensitivity: value })
    toast.success(value === 'strict' ? 'Mode ketat aktif' : 'Mode normal aktif')
  }

  async function changeDedupe(seconds: number) {
    await updateSettings({ dedupeWindowSec: seconds })
  }

  async function toggleReview(value: boolean) {
    await updateSettings({ reviewLowConfidence: value })
  }

  async function toggleCapture() {
    if (captureActive.value) {
      await updateSettings({ captureEnabled: false, captureUntil: null })
      toast.message('Perekaman dihentikan')
      return
    }

    await updateSettings({ captureEnabled: true, captureUntil: Date.now() + 10 * 60_000 })
    await pushNativeConfig()
    toast.success('Merekam notifikasi selama 10 menit', {
      description: 'Lihat hasilnya di simulator.',
    })
  }

  async function battery() {
    showBatterySheet()
  }

  async function openAccess() {
    const opened = await openNotificationSettings()
    if (!opened) {
      toast.message('Buka Setelan Android → Akses notifikasi')
    } else {
      setTimeout(() => void refreshStatus(), 1_200)
    }
  }

  /** Force the listener to rebind when access is granted but the service died. */
  async function repairListener() {
    if (repairing.value) return
    repairing.value = true
    try {
      if (!isAndroid()) {
        toast.message('Pemulihan hanya tersedia di Android.')
        return
      }
      await rebindListener()
      await refreshStatus()
      if (status.value.serviceConnected) {
        toast.success('Pembacaan notifikasi aktif kembali')
      } else {
        toast.error('Belum tersambung', {
          description: 'Buka Setelan → Akses notifikasi, matikan lalu nyalakan SoundQR.',
        })
      }
    } catch {
      toast.error('Gagal memulihkan pembacaan notifikasi.')
    } finally {
      repairing.value = false
    }
  }

  return {
    templates: TEMPLATES,
    settings,
    status,
    sources,
    apps,
    loading,
    repairing,
    addOpen,
    editorOpen,
    appSearch,
    manualPackage,
    manualLabel,
    editing,
    draft,
    enabledCount,
    captureActive,
    captureRemaining,
    searchResults,
    init,
    dispose,
    toggleSource,
    openEditor,
    loadPreset,
    saveEditor,
    addSource,
    addInstalled,
    changeSensitivity,
    changeDedupe,
    toggleReview,
    toggleCapture,
    battery,
    openAccess,
    repairListener,
  }
}
