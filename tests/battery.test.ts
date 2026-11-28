import { describe, expect, it } from 'vitest'
import { batteryState } from '../app/lib/battery'
import type { SystemStatus } from '../app/lib/types'

function status(patch: Partial<SystemStatus> = {}): SystemStatus {
  return {
    listenerEnabled: true,
    serviceConnected: true,
    batteryExempt: true,
    backgroundUnrestricted: true,
    autostartAllowed: true,
    oem: 'MIUI',
    batteryOptimized: true,
    notificationsEnabled: true,
    platform: 'android',
    ...patch,
  }
}

describe('battery status', () => {
  it('stays neutral outside Android', () => {
    expect(batteryState(status({ platform: 'web' })).label).toBe('Android')
  })

  it('asks for the Doze exemption first', () => {
    const state = batteryState(status({ batteryExempt: false }))
    expect(state.label).toBe('Atur')
    expect(state.needsAction).toBe(true)
  })

  it('never claims ready while MIUI blocks the background', () => {
    const state = batteryState(
      status({ batteryExempt: true, backgroundUnrestricted: false, batteryOptimized: false })
    )
    expect(state.label).toBe('Dibatasi')
    expect(state.tone).toBe('review')
    expect(state.hint).toContain('MIUI')
  })

  it('asks for autostart when MIUI blocks it', () => {
    const state = batteryState(status({ autostartAllowed: false }))
    expect(state.label).toBe('Autostart mati')
    expect(state.needsAction).toBe(true)
  })

  it('asks for a manual check when the OEM switch is unreadable', () => {
    const state = batteryState(status({ backgroundUnrestricted: null }))
    expect(state.label).toBe('Periksa')
    expect(state.tone).not.toBe('paid')
  })

  it('is ready only when every readable switch passes', () => {
    const state = batteryState(status())
    expect(state.label).toBe('Siap')
    expect(state.tone).toBe('paid')
    expect(state.needsAction).toBe(false)
  })
})
