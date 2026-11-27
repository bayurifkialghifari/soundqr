import { toast } from 'vue-sonner'
import { ingestManyNativeEvents, type NativeEvent } from '~/lib/ingest'
import { clearSpool, isAndroid, readSpool } from '~/lib/native'

let timer: ReturnType<typeof setInterval> | null = null
let draining = false

export function useSpool() {
  const { refreshSummary } = useApp()

  async function drain(): Promise<number> {
    if (!isAndroid() || draining) return 0
    draining = true

    try {
      const content = await readSpool()
      if (!content.trim()) return 0

      const events: NativeEvent[] = []
      for (const line of content.split('\n')) {
        const trimmed = line.trim()
        if (!trimmed) continue
        try {
          events.push(JSON.parse(trimmed) as NativeEvent)
        } catch {
          // A partial last line is left for the next drain.
        }
      }

      if (events.length === 0) {
        await clearSpool()
        return 0
      }

      const results = await ingestManyNativeEvents(events)
      await clearSpool()
      await refreshSummary()

      const stored = results.filter((result) => result.stored).length
      if (stored > 0) {
        toast.success(`${stored} notifikasi tersinkron`, {
          description: 'Data dari layanan latar belakang sudah masuk ke riwayat.',
        })
      }
      return stored
    } catch {
      return 0
    } finally {
      draining = false
    }
  }

  function start(): void {
    if (!isAndroid() || timer) return
    void drain()
    timer = setInterval(() => void drain(), 5_000)

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void drain()
      })
    }
  }

  function stop(): void {
    if (timer) clearInterval(timer)
    timer = null
  }

  return { start, stop, drain }
}
