import { describe, expect, it } from 'vitest'
import {
  NEURAL_VOICE,
  isNeuralVoice,
  voiceDetail,
  voiceLabel,
  voiceTitle,
} from '../app/lib/tts/voice'

describe('voice labels', () => {
  it('marks the downloaded model as neural', () => {
    expect(isNeuralVoice(NEURAL_VOICE)).toBe(true)
    expect(voiceLabel(NEURAL_VOICE)).toBe('Neural')
    expect(voiceTitle(NEURAL_VOICE, 3)).toBe('Suara neural Indonesia')
    expect(voiceDetail(NEURAL_VOICE)).toContain('neural offline')
  })

  it('keeps device voices separate from the neural sentinel', () => {
    expect(isNeuralVoice('id-id-x-ide-local')).toBe(false)
    expect(voiceLabel('id-id-x-ide-local')).toBe('Alternatif')
    expect(voiceLabel(null)).toBe('Bawaan')
    expect(voiceDetail('id-id-x-ide-local')).toBe('ID-ID · offline')
  })
})
