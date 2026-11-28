export interface VoiceCharacter {
  id: 'normal' | 'heavy' | 'light'
  label: string
  hint: string
  speed: number
  pitch: number
}

/** Pitch/rate presets so a single device voice still has distinct characters. */
export const VOICE_CHARACTERS: VoiceCharacter[] = [
  { id: 'normal', label: 'Normal', hint: 'Bawaan', speed: 1, pitch: 1 },
  { id: 'heavy', label: 'Berat', hint: 'Lebih dalam', speed: 0.95, pitch: 0.85 },
  { id: 'light', label: 'Ringan', hint: 'Lebih tinggi', speed: 1.05, pitch: 1.15 },
]

export function voiceLabel(name: string | null): string {
  return name ? 'Alternatif' : 'Bawaan'
}

/** Friendly name for a raw engine voice, e.g. id-id-x-idd-local -> Indonesia 1. */
export function voiceTitle(name: string, index: number): string {
  return `Suara ${index + 1}`
}

export function voiceDetail(name: string): string {
  const parts = name.toLowerCase().split('-')
  const locale = parts.slice(0, 2).join('-').toUpperCase()
  const kind = parts[parts.length - 1] ?? ''
  const tag = kind === 'local' ? 'offline' : kind === 'network' ? 'online' : 'standar'
  return `${locale} · ${tag}`
}
