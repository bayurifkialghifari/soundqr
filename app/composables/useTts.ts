import { toast } from 'vue-sonner'
import { isAndroid, playChime as playNativeChime, SoundQrNative } from '~/lib/native'
import { buildSpeechText } from '~/lib/tts/terbilang'
import type { TtsSettings } from '~/lib/types'

const speaking = ref(false)
let webUtterance: SpeechSynthesisUtterance | null = null
let webAudio: AudioContext | null = null
let webAudioElement: HTMLAudioElement | null = null

type AudioContextConstructor = typeof AudioContext

function webVoice(name?: string | null): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null
  const voices = speechSynthesis.getVoices()
  if (name) {
    const exact = voices.find((voice) => (voice.voiceURI || voice.name) === name)
    if (exact) return exact
  }
  return (
    voices.find((voice) => voice.lang?.toLowerCase() === 'id-id') ??
    voices.find((voice) => voice.lang?.toLowerCase().startsWith('id')) ??
    null
  )
}

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (webAudio) return webAudio

  const constructor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext

  if (!constructor) return null
  webAudio = new constructor()
  return webAudio
}

async function playBuiltinWebChime(volume: number): Promise<void> {
  const context = audioContext()
  if (!context) return

  try {
    if (context.state === 'suspended') await context.resume()

    const master = context.createGain()
    master.gain.value = Math.max(0, Math.min(1, volume))
    master.connect(context.destination)

    const start = context.currentTime
    const notes = [
      { frequency: 1567.98, offset: 0, duration: 0.22, gain: 0.55 },
      { frequency: 2093.0, offset: 0.13, duration: 0.42, gain: 0.65 },
    ]

    for (const note of notes) {
      const oscillator = context.createOscillator()
      const envelope = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = note.frequency

      const noteStart = start + note.offset
      envelope.gain.setValueAtTime(0.0001, noteStart)
      envelope.gain.exponentialRampToValueAtTime(note.gain, noteStart + 0.008)
      envelope.gain.exponentialRampToValueAtTime(0.0001, noteStart + note.duration)

      oscillator.connect(envelope)
      envelope.connect(master)
      oscillator.start(noteStart)
      oscillator.stop(noteStart + note.duration + 0.02)
    }

    await new Promise<void>((resolve) => {
      setTimeout(resolve, 620)
    })
  } catch {
    // Audio is best-effort; the spoken amount still plays.
  }
}

async function playWebChime(path: string | null, volume: number): Promise<void> {
  if (!path) {
    await playBuiltinWebChime(volume)
    return
  }

  try {
    webAudioElement?.pause()
    const audio = new Audio(path)
    audio.volume = Math.max(0, Math.min(1, volume))
    webAudioElement = audio
    await new Promise<void>((resolve) => {
      audio.onended = () => resolve()
      audio.onerror = () => resolve()
      void audio.play().catch(() => resolve())
    })
  } catch {
    // Fall back silently when the browser blocks autoplay.
  } finally {
    webAudioElement = null
  }
}

async function playChime(override?: Partial<TtsSettings>): Promise<void> {
  const { settings } = useApp()
  const tts = { ...settings.value.tts, ...(override ?? {}) }
  const chime = tts.chime
  if (!chime.enabled) return

  if (isAndroid()) {
    await playNativeChime(chime.path, chime.volume)
    return
  }

  await playWebChime(chime.path, chime.volume)
}

async function speakText(text: string, override?: Partial<TtsSettings>): Promise<void> {
  const { settings } = useApp()
  const tts = { ...settings.value.tts, ...(override ?? {}) }
  const clean = text.trim()
  if (!clean) return

  speaking.value = true
  try {
    if (isAndroid()) {
      const result = await SoundQrNative.speak({
        text: clean,
        speed: tts.speed,
        pitch: tts.pitch,
        volume: tts.volume,
        voice: tts.voice,
        repeat: Math.max(1, tts.repeat),
        chimeEnabled: tts.chime.enabled,
        chimePath: tts.chime.path,
        chimeVolume: tts.chime.volume,
      })
      if (!result.spoken) {
        toast.error('Suara tidak tersedia', {
          description: 'Unduh suara neural di Setelan → Suara.',
        })
      }
      return
    }

    if (tts.chime.enabled) await playWebChime(tts.chime.path, tts.chime.volume)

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
        const voice = webVoice(tts.voice)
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
  context: { amount?: number; source?: string; sender?: string } = {},
  override?: Partial<TtsSettings>
): Promise<void> {
  const { settings } = useApp()
  const tts = { ...settings.value.tts, ...(override ?? {}) }
  const text = buildSpeechText(template ?? tts.template, {
    amount: context.amount ?? 50_000,
    source: context.source ?? 'DANA',
    sender: context.sender,
    withRupiah: tts.withRupiah,
  })
  await speakText(text, override)
}

async function stop(): Promise<void> {
  if (isAndroid()) {
    try {
      await SoundQrNative.stop()
    } catch {
      // Ignore when nothing is speaking.
    }
  } else {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
    webAudioElement?.pause()
    webAudioElement = null
  }
  speaking.value = false
}

export function useTts() {
  return { speaking, speakText, preview, playChime, stop, webVoice }
}
