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
import { readSpool, openNotificationSettings } from '~/lib/native'

export interface Fixture {
  id: string
  package: string
  templateId: string
  title: string
  text: string
  bigText?: string
  expect: { matched: boolean; amount?: number; sender?: string; minConfidence?: number }
}

export const SIMULATOR_TEMPLATES = [
  'dana',
  'gopay',
  'gobiz',
  'shopeepay',
  'ovo',
  'bca',
  'livin',
  'brimo',
  'jago',
  'seabank',
  'generic',
] as const

export function useSimulator() {
  const route = useRoute()
  const { settings, status, refreshStatus, refreshSummary } = useApp()
  const { refresh: refreshTransactions } = useTransactions()
  const { speakText } = useTts()
  const { drain } = useSpool()

  const fixtures = fixtureJson.cases as Fixture[]
  const loadingFixture = ref<string | null>(null)

  const packageName = ref((route.query.package as string) || 'id.dana')
  const templateId = ref((route.query.template as string) || 'dana')
  const title = ref('DANA')
  const text = ref('Pembayaran QRIS berhasil. Rp50.000 telah diterima dari Budi.')
  const bigText = ref('')
  const ingesting = ref(false)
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

  async function init() {
    await refreshStatus()
    await refreshSpool()
  }

  function pickFixture(fixture: Fixture) {
    loadingFixture.value = fixture.id
    packageName.value = fixture.package
    templateId.value = fixture.templateId
    title.value = fixture.title
    text.value = fixture.text
    bigText.value = fixture.bigText ?? ''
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
    templates: SIMULATOR_TEMPLATES,
    settings,
    status,
    loadingFixture,
    packageName,
    templateId,
    title,
    text,
    bigText,
    ingesting,
    spoolContent,
    spoolLoading,
    parsed,
    decision,
    threshold,
    init,
    pickFixture,
    ingest,
    playVoice,
    refreshSpool,
    syncSpool,
    openAccess,
    refreshStatus,
  }
}
