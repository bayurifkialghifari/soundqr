import raw from '../../CHANGELOG.md?raw'

export interface ChangelogSection {
  title: string
  items: string[]
}

export interface ChangelogEntry {
  version: string
  date: string
  sections: ChangelogSection[]
}

/** Parses the Keep a Changelog file into versioned sections. */
export function parseChangelog(source: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = []
  let entry: ChangelogEntry | null = null
  let section: ChangelogSection | null = null

  for (const line of source.split(/\r?\n/)) {
    const heading = /^## \[([^\]]+)\](?: - (.+))?$/.exec(line)
    if (heading) {
      const version = heading[1] ?? ''
      if (version.toLowerCase() === 'unreleased') {
        entry = null
        section = null
        continue
      }
      entry = { version, date: heading[2]?.trim() ?? '', sections: [] }
      entries.push(entry)
      section = null
      continue
    }

    if (!entry) continue

    const subheading = /^### (.+)$/.exec(line)
    if (subheading) {
      section = { title: subheading[1]?.trim() ?? '', items: [] }
      entry.sections.push(section)
      continue
    }

    const item = /^- (.+)$/.exec(line)
    if (item && section) {
      section.items.push((item[1] ?? '').replace(/`/g, '').trim())
      continue
    }

    if (section && section.items.length > 0 && /^\s{2,}\S/.test(line)) {
      const index = section.items.length - 1
      section.items[index] = `${section.items[index]} ${line.trim()}`.replace(/`/g, '')
    }
  }

  return entries
}

export const changelog = parseChangelog(raw)
export const appVersion = changelog[0]?.version ?? '0.0.0'
