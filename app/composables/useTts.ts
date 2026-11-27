import { toast } from 'vue-sonner'
import { isAndroid, SoundQrNative } from '~/lib/native'
import { buildSpeechText } from '~/lib/tts/terbilang'
import type { TtsSettings } from '~/lib/types'

const speaking = ref(false)
let webUtterance: SpeechSynthesisUtterance | null = null

function webVoice(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null
  const voices = speechSynthesis.getVoices()
  return (
    voices.find((voice) => voice.lang?.toLowerCase() === 'id-id') ??
    voices.find((voice) => voice.lang?.toLowerCase().startsWith('id')) ??
    null
  )
}

async function speakText(text: string, override?: Partial<TtsSettings>): Promise<void> {
  const { settings } = useApp()
  const tts = { ...settings.value.tts, ...(override ?? {}) }
  const clean = text.trim()
  if (!clean) return

  speaking.value = true
  try {
    if (isAndroid()) {
      await SoundQrNative.speak({
        text: clean,
        speed: tts.speed,
        pitch: tts.pitch,
        volume: tts.volume,
        engine: tts.engine,
      })
      return
    }

    if (typeof speechSynthesis === 'undefined') {
      toast.error('Perangkat ini tidak mendukung suara.')
      return
    }

    speechSynthesis.cancel()
    for (let index = 0; index < Math.max(tts.repeat, 1); index += 1) {
      await new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(clean)
        utterance.lang = 'id-ID'
        utterance.rate = tts.speed
        utterance.pitch = tts.pitch
        utterance.volume = tts.volume
        const voice = webVoice()
        if (voice) utterance.voice = voice
        utterance.onend = () => resolve()
        utterance.onerror = () => resolve()
        webUtterance = utterance
        speechSynthesis.speak(utterance)
      })
    }
  } finally {
    speaking.value = false
    webUtterance = null
  }
}

async function preview(
  template?: string,
  context: { amount?: number; source?: string; sender?: string } = {}
): Promise<void> {
  const { settings } = useApp()
  const text = buildSpeechText(template ?? settings.value.tts.template, {
    amount: context.amount ?? 50_000,
    source: context.source ?? 'DANA',
    sender: context.sender,
    withRupiah: settings.value.tts.withRupiah,
  })
  await speakText(text)
}

async function stop(): Promise<void> {
  if (isAndroid()) {
    try {
      await SoundQrNative.stop()
    } catch {
      // Ignore when nothing is speaking.
    }
  } else if (typeof speechSynthesis !== 'undefined') {
    speechSynthesis.cancel()
  }
  speaking.value = false
}

export function useTts() {
  return { speaking, speakText, preview, stop, webVoice }
}
