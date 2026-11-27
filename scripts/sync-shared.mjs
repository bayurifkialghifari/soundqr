import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const files = [
  {
    from: 'shared/notification-templates.json',
    targets: [
      'public/shared/notification-templates.json',
      'android/app/src/main/assets/notification-templates.json',
    ],
  },
  {
    from: 'shared/fixtures/notifications.json',
    targets: ['android/app/src/test/resources/notification-fixtures.json'],
  },
]

for (const file of files) {
  const source = resolve(file.from)
  if (!existsSync(source)) continue

  for (const target of file.targets) {
    const destination = resolve(target)
    const androidRoot = resolve('android')
    if (target.startsWith('android/') && !existsSync(androidRoot)) continue
    mkdirSync(resolve(destination, '..'), { recursive: true })
    copyFileSync(source, destination)
  }
}

console.log('[sync-shared] shared assets synced')
