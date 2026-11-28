export interface VoiceCharacter {
  id: 'normal' | 'heavy' | 'light'
  label: string
  hint: string
  speed: number
  pitch: number
}

/** Sentinel stored in tts.voice for the downloaded neural model. */
export const NEURAL_VOICE = 'neural'
export const NEURAL_VOICE_MB = 21

/** Pitch/rate presets so a single device voice still has distinct characters. */
export const VOICE_CHARACTERS: VoiceCharacter[] = [
  { id: 'normal', label: 'Normal', hint: 'Bawaan', speed: 1, pitch: 1 },
  { id: 'heavy', label: 'Berat', hint: 'Lebih dalam', speed: 0.95, pitch: 0.85 },
  { id: 'light', label: 'Ringan', hint: 'Lebih tinggi', speed: 1.05, pitch: 1.15 },
]

export function isNeuralVoice(name: string | null | undefined): boolean {
  return name === NEURAL_VOICE
}

export function voiceLabel(name: string | null): string {
  if (isNeuralVoice(name)) return 'Neural'
  return name ? 'Alternatif' : 'Bawaan'
}

/** Friendly name for a raw engine voice, e.g. id-id-x-idd-local -> Suara 1. */
export function voiceTitle(name: string, index: number): string {
  if (isNeuralVoice(name)) return 'Suara neural Indonesia'
  return `Suara ${index + 1}`
}

export function voiceDetail(name: string): string {
  if (isNeuralVoice(name)) return 'id-ID · neural offline'
  const parts = name.toLowerCase().split('-')
  const locale = parts.slice(0, 2).join('-').toUpperCase()
  const kind = parts[parts.length - 1] ?? ''
  const tag = kind === 'local' ? 'offline' : kind === 'network' ? 'online' : 'standar'
  return `${locale} · ${tag}`
}
