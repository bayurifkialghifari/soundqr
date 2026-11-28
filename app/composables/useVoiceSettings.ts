import { toast } from 'vue-sonner'
import { clearSoundFile, isAndroid, pickSoundFile } from '~/lib/native'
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
  const { preview, playChime, stop, speaking } = useTts()

  const draft = reactive({
    engine: settings.value.tts.engine as TtsEngine,
    speed: settings.value.tts.speed,
    pitch: settings.value.tts.pitch,
    volume: settings.value.tts.volume,
    template: settings.value.tts.template,
    withRupiah: settings.value.tts.withRupiah,
    repeat: settings.value.tts.repeat,
    chime: { ...settings.value.tts.chime },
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

  function pickWebFile(): Promise<{ path: string; name: string } | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'audio/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) {
          resolve(null)
          return
        }
        if (file.size > 2 * 1024 * 1024) {
          toast.error('Ukuran suara maksimal 2 MB.')
          resolve(null)
          return
        }
        const reader = new FileReader()
        reader.onload = () => resolve({ path: String(reader.result), name: file.name })
        reader.onerror = () => resolve(null)
        reader.readAsDataURL(file)
      }
      input.click()
    })
  }

  async function chooseChime() {
    const picked = isAndroid() ? await pickSoundFile() : await pickWebFile()
    if (!picked) return

    draft.chime.path = picked.path
    draft.chime.name = picked.name
    draft.chime.enabled = true
    await save()
    toast.success('Suara masuk dipasang')
  }

  async function removeChime() {
    if (isAndroid()) await clearSoundFile()
    draft.chime.path = null
    draft.chime.name = null
    await save()
    toast.message('Kembali ke suara bawaan')
  }

  async function previewChime() {
    await playChime({ chime: { ...draft.chime } })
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
    chooseChime,
    removeChime,
    previewChime,
    stop,
    engineLabel,
  }
}
