import { toast } from 'vue-sonner'
import {
  clearSoundFile,
  deleteVoiceModel,
  downloadVoiceModel,
  getSpeechStatus,
  getVoiceModel,
  isAndroid,
  listVoices,
  pickSoundFile,
  SoundQrNative,
} from '~/lib/native'
import type { DeviceVoice, SpeechStatus, TtsSettings, VoiceModelStatus } from '~/lib/types'
import { isNeuralVoice, VOICE_CHARACTERS } from '~/lib/tts/voice'

export const VOICE_PRESETS = [
  { template: '{amount} telah diterima', label: 'Standar', sample: 'Lima puluh ribu rupiah telah diterima' },
  { template: '{source}: {amount} masuk', label: 'Dengan sumber', sample: 'DANA: lima puluh ribu rupiah masuk' },
  { template: 'Pembayaran {amount} dari {sender}', label: 'Dengan pengirim', sample: 'Pembayaran lima puluh ribu rupiah dari Budi' },
  { template: '{amount} masuk. Terima kasih.', label: 'Ramah', sample: 'Lima puluh ribu rupiah masuk. Terima kasih.' },
] as const

function webVoices(): DeviceVoice[] {
  if (typeof speechSynthesis === 'undefined') return []
  return speechSynthesis
    .getVoices()
    .filter((voice) => voice.lang?.toLowerCase().startsWith('id'))
    .map((voice) => ({
      name: voice.voiceURI || voice.name,
      locale: voice.lang,
      quality: 0,
      latency: 0,
    }))
}

export function useVoiceSettings() {
  const { settings, updateSettings } = useApp()
  const { preview, playChime, stop, speaking } = useTts()

  const voices = ref<DeviceVoice[]>([])
  const voicesLoading = ref(false)
  const voiceModel = ref<VoiceModelStatus>({ ready: false, downloading: false, progress: 0 })
  const speech = ref<SpeechStatus>({ engineReady: false, indonesian: false, voiceCount: 0 })
  let modelListener: { remove: () => Promise<void> } | null = null

  const draft = reactive({
    voice: settings.value.tts.voice,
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

  async function loadVoices() {
    voicesLoading.value = true
    try {
      if (isAndroid()) {
        voices.value = await listVoices()
      } else {
        voices.value = webVoices()
        if (typeof speechSynthesis !== 'undefined' && !voices.value.length) {
          speechSynthesis.onvoiceschanged = () => {
            voices.value = webVoices()
          }
        }
      }
    } finally {
      voicesLoading.value = false
    }
  }

  async function loadSpeechStatus() {
    if (!isAndroid()) return
    speech.value = await getSpeechStatus()
  }

  async function loadVoiceModel() {
    if (!isAndroid()) return
    voiceModel.value = await getVoiceModel()
    modelListener = await SoundQrNative.addListener(
      'voiceModelProgress',
      (event: { progress: number }) => {
        const done = event.progress >= 100
        voiceModel.value = {
          ready: done || voiceModel.value.ready,
          downloading: !done,
          progress: event.progress,
        }
      }
    )
  }

  function init() {
    void loadVoices()
    void loadSpeechStatus()
    void loadVoiceModel()
    setTimeout(() => {
      hydrating = false
    }, 80)
  }

  function dispose() {
    if (saveTimer) clearTimeout(saveTimer)
    if (modelListener) void modelListener.remove()
    modelListener = null
  }

  async function save() {
    await updateSettings({ tts: snapshot() }, { silent: true })
  }

  function snapshot(): TtsSettings {
    return { ...draft, chime: { ...draft.chime } }
  }

  async function choosePreset(template: string) {
    draft.template = template
    await preview(template, { amount: 50_000, source: 'DANA', sender: 'Budi' }, snapshot())
  }

  async function test(amount: number) {
    await preview(draft.template, { amount, source: 'DANA', sender: 'Budi' }, snapshot())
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
    await preview(draft.template, { amount: 50_000, source: 'DANA', sender: 'Budi' }, snapshot())
  }

  async function selectVoice(name: string | null) {
    if (isNeuralVoice(name) && !voiceModel.value.ready) {
      const ok = await downloadVoice()
      if (!ok) return
    }
    draft.voice = name
    await save()
    await preview(draft.template, { amount: 50_000, source: 'DANA', sender: 'Budi' }, snapshot())
  }

  async function downloadVoice(): Promise<boolean> {
    if (voiceModel.value.downloading) return false
    voiceModel.value = { ...voiceModel.value, downloading: true, progress: 0 }
    const ok = await downloadVoiceModel()
    voiceModel.value = { ready: ok, downloading: false, progress: ok ? 100 : 0 }
    if (ok) toast.success('Suara neural siap dipakai')
    else toast.error('Suara neural gagal diunduh.')
    return ok
  }

  async function removeVoice() {
    await deleteVoiceModel()
    voiceModel.value = { ready: false, downloading: false, progress: 0 }
    if (isNeuralVoice(draft.voice)) {
      draft.voice = null
      await save()
    }
    toast.message('Model suara neural dihapus')
  }

  async function applyCharacter(id: string) {
    const character = VOICE_CHARACTERS.find((item) => item.id === id)
    if (!character) return
    draft.speed = character.speed
    draft.pitch = character.pitch
    await preview(draft.template, { amount: 50_000, source: 'DANA', sender: 'Budi' }, snapshot())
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

  return {
    presets: VOICE_PRESETS,
    characters: VOICE_CHARACTERS,
    voices,
    voicesLoading,
    voiceModel,
    speech,
    draft,
    speaking,
    init,
    dispose,
    choosePreset,
    test,
    testCustom,
    selectVoice,
    downloadVoice,
    removeVoice,
    applyCharacter,
    chooseChime,
    removeChime,
    previewChime,
    stop,
  }
}
