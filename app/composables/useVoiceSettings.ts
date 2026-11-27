import { toast } from 'vue-sonner'
import type { TtsEngine } from '~/lib/types'

export const VOICE_PRESETS = [
  { template: '{amount} telah diterima', label: 'Standar', sample: 'Lima puluh ribu rupiah telah diterima' },
  { template: '{source}: {amount} masuk', label: 'Dengan sumber', sample: 'DANA: lima puluh ribu rupiah masuk' },
  { template: 'Pembayaran {amount} dari {sender}', label: 'Dengan pengirim', sample: 'Pembayaran lima puluh ribu rupiah dari Budi' },
  { template: '{amount} masuk. Terima kasih.', label: 'Ramah', sample: 'Lima puluh ribu rupiah masuk. Terima kasih.' },
] as const

export const VOICE_ENGINES = [
  {
    id: 'system' as const,
    label: 'Suara sistem Android',
    hint: 'Paling ringan. Kualitas tergantung suara Indonesia di perangkat.',
  },
  {
    id: 'piper' as const,
    label: 'Piper neural (offline)',
    hint: 'Suara lebih natural. Model 21 MB dibundel di APK.',
  },
] as const

export function useVoiceSettings() {
  const { settings, updateSettings } = useApp()
  const { preview, stop, speaking } = useTts()

  const draft = reactive({
    engine: settings.value.tts.engine as TtsEngine,
    speed: settings.value.tts.speed,
    pitch: settings.value.tts.pitch,
    volume: settings.value.tts.volume,
    template: settings.value.tts.template,
    withRupiah: settings.value.tts.withRupiah,
    repeat: settings.value.tts.repeat,
  })

  let saveTimer: ReturnType<typeof setTimeout> | null = null
  let hydrating = true

  watch(
    draft,
    () => {
      if (hydrating) return
      if (saveTimer) clearTimeout(saveTimer)
      saveTimer = setTimeout(() => void save(), 450)
    },
    { deep: true }
  )

  function init() {
    setTimeout(() => {
      hydrating = false
    }, 80)
  }

  function dispose() {
    if (saveTimer) clearTimeout(saveTimer)
  }

  async function save() {
    await updateSettings({ tts: { ...draft } }, { silent: true })
  }

  async function choosePreset(template: string) {
    draft.template = template
    await preview(template, { amount: 50_000, source: 'DANA', sender: 'Budi' })
  }

  async function test(amount: number) {
    await preview(draft.template, { amount, source: 'DANA', sender: 'Budi' })
  }

  async function testCustom() {
    const text = draft.template
      .replaceAll('{amount}', 'lima puluh ribu rupiah')
      .replaceAll('{source}', 'DANA')
      .replaceAll('{sender}', 'Budi')
    if (!text.trim()) {
      toast.error('Template masih kosong.')
      return
    }
    await preview(draft.template, { amount: 50_000, source: 'DANA', sender: 'Budi' })
  }

  function engineLabel(engine: string): string {
    return engine === 'piper' ? 'Piper' : 'Sistem'
  }

  return {
    presets: VOICE_PRESETS,
    engines: VOICE_ENGINES,
    draft,
    speaking,
    init,
    dispose,
    choosePreset,
    test,
    testCustom,
    stop,
    engineLabel,
  }
}
