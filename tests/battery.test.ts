import { describe, expect, it } from 'vitest'
import { batteryState } from '../app/lib/battery'
import type { SystemStatus } from '../app/lib/types'

function status(patch: Partial<SystemStatus> = {}): SystemStatus {
  return {
    listenerEnabled: true,
    serviceConnected: true,
    batteryExempt: true,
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

  it('asks for the exemption when Doze still applies', () => {
    const state = batteryState(status({ batteryExempt: false, batteryOptimized: false }))
    expect(state.label).toBe('Atur')
    expect(state.needsAction).toBe(true)
    expect(state.tone).toBe('review')
  })

  it('is ready once the exemption is granted', () => {
    const state = batteryState(status())
    expect(state.label).toBe('Siap')
    expect(state.tone).toBe('paid')
    expect(state.needsAction).toBe(false)
  })

  it('never mentions a specific vendor', () => {
    const hints = [
      batteryState(status()).hint,
      batteryState(status({ batteryExempt: false })).hint,
    ]
    for (const hint of hints) {
      expect(hint.toLowerCase()).not.toMatch(/miui|xiaomi|samsung|pixel/)
    }
  })
})
