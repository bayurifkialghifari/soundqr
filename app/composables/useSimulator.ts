import { toast } from 'vue-sonner'
import fixtureJson from '~~/shared/fixtures/notifications.json'
import { ingestNotification } from '~/lib/ingest'
import {
  autoAnnounceThreshold,
  parseNotification,
  shouldAnnounce,
} from '~/lib/notif/parser'
import { getTemplate } from '~/lib/notif/templates'
import { buildSpeechText } from '~/lib/tts/terbilang'
import {
  openNotificationSettings,
  postTestNotification,
  readSpool,
  requestNotificationPermission,
} from '~/lib/native'

export interface Fixture {
  id: string
  package: string
  templateId: string
  title: string
  text: string
  bigText?: string
  expect: { matched: boolean; amount?: number; sender?: string; minConfidence?: number }
}

export function useSimulator() {
  const { settings, status, refreshStatus, refreshSummary } = useApp()
  const { refresh: refreshTransactions } = useTransactions()
  const { speakText } = useTts()
  const { drain } = useSpool()

  const fixtures = fixtureJson.cases as Fixture[]
  const loadingFixture = ref<string | null>(null)
  const selectedId = ref('')

  const packageName = ref('id.dana')
  const templateId = ref('dana')
  const title = ref('DANA')
  const text = ref('')
  const bigText = ref('')
  const ingesting = ref(false)
  const posting = ref(false)
  const spoolContent = ref('')
  const spoolLoading = ref(false)

  const parsed = computed(() =>
    parseNotification(
      {
        package: packageName.value,
        templateId: templateId.value,
        title: title.value,
        text: text.value,
        bigText: bigText.value || undefined,
      },
      settings.value.sensitivity
    )
  )

  const decision = computed(() =>
    shouldAnnounce(parsed.value, settings.value.sensitivity, settings.value.reviewLowConfidence)
  )

  const threshold = computed(() => autoAnnounceThreshold(settings.value.sensitivity))

  function applyFixture(fixture: Fixture) {
    selectedId.value = fixture.id
    packageName.value = fixture.package
    templateId.value = fixture.templateId
    title.value = fixture.title
    text.value = fixture.text
    bigText.value = fixture.bigText ?? ''
  }

  async function init() {
    await Promise.all([refreshStatus(), refreshSpool()])
    const first = fixtures[0]
    if (first) applyFixture(first)
  }

  function pickFixture(fixture: Fixture) {
    loadingFixture.value = fixture.id
    applyFixture(fixture)
    loadingFixture.value = null
  }

  async function ingest() {
    ingesting.value = true
    try {
      const result = await ingestNotification(
        {
          package: packageName.value,
          notification_title: title.value,
          notification_text: text.value,
          notification_big_text: bigText.value || undefined,
          timestamp_ms: Date.now(),
          notification_key: `sim-${Date.now()}`,
        },
        { settings: settings.value }
      )

      if (result.stored) {
        await Promise.all([refreshSummary(), refreshTransactions({ limit: 40 })])
        toast.success(result.message, { description: result.ttsText ?? undefined })
        if (result.decision === 'announce' || result.decision === 'linked') {
          await speakText(result.ttsText ?? '')
        }
      } else {
        toast.message(result.message)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal memproses.')
    } finally {
      ingesting.value = false
    }
  }

  async function postTest() {
    if (status.value.platform !== 'android') {
      toast.message('Notifikasi uji hanya tersedia di Android.')
      return
    }

    posting.value = true
    try {
      if (!status.value.notificationsEnabled) {
        await requestNotificationPermission()
        await refreshStatus()
        toast.message('Izinkan notifikasi, lalu tekan lagi.')
        return
      }

      const sent = await postTestNotification({
        title: title.value,
        text: text.value,
        template: templateId.value,
      })

      if (!sent) {
        toast.error('Notifikasi uji gagal dikirim.')
        return
      }

      toast.success('Notifikasi uji dikirim', {
        description: 'Cek laci notifikasi. Listener akan memprosesnya.',
      })
    } finally {
      posting.value = false
    }
  }

  async function playVoice() {
    if (parsed.value.amount == null) {
      toast.error('Nominal belum terbaca.')
      return
    }
    const label = getTemplate(templateId.value)?.label ?? packageName.value
    const speech = buildSpeechText(settings.value.tts.template, {
      amount: parsed.value.amount,
      source: label,
      sender: parsed.value.sender,
      withRupiah: settings.value.tts.withRupiah,
    })
    await speakText(speech)
  }

  async function refreshSpool() {
    spoolLoading.value = true
    try {
      spoolContent.value = await readSpool()
    } finally {
      spoolLoading.value = false
    }
  }

  async function syncSpool() {
    const stored = await drain()
    await refreshSpool()
    toast.message(stored > 0 ? `${stored} event masuk` : 'Tidak ada event baru')
  }

  async function openAccess() {
    await openNotificationSettings()
    setTimeout(() => void refreshStatus(), 1_200)
  }

  return {
    fixtures,
    settings,
    status,
    loadingFixture,
    selectedId,
    packageName,
    templateId,
    title,
    text,
    bigText,
    ingesting,
    posting,
    spoolContent,
    spoolLoading,
    parsed,
    decision,
    threshold,
    init,
    pickFixture,
    ingest,
    postTest,
    playVoice,
    refreshSpool,
    syncSpool,
    openAccess,
    refreshStatus,
  }
}
