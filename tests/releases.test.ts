import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { appVersion, releases } from '../app/lib/releases'

const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8')
) as { version: string }

describe('release notes', () => {
  it('starts with the version in package.json', () => {
    // The About screen and the Settings footer read `releases[0]`, so a stale
    // first entry makes a fresh APK still look old.
    expect(appVersion).toBe(pkg.version)
  })

  it('lists versions once, newest first', () => {
    const versions = releases.map(release => release.version)
    expect(new Set(versions).size).toBe(versions.length)

    const sorted = [...versions].sort((left, right) => {
      const [a, b] = [left.split('.').map(Number), right.split('.').map(Number)] as const
      return b[0] - a[0] || b[1] - a[1] || b[2] - a[2]
    })
    expect(versions).toEqual(sorted)
  })

  it('gives every release a readable entry', () => {
    for (const release of releases) {
      expect(release.version).toMatch(/^\d+\.\d+\.\d+$/)
      expect(release.date.trim()).not.toBe('')
      expect(release.title.trim()).not.toBe('')
      expect(release.highlights.length).toBeGreaterThan(0)
      for (const item of release.highlights) expect(item.trim()).not.toBe('')
    }
  })
})
