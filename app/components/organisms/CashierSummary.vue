<script setup lang="ts">
import { BellRing, Volume2 } from '@lucide/vue'

defineProps<{
  total: number
  count: number
  listenerEnabled: boolean
  engine: string
}>()
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-hairline bg-surface">
    <div class="flex items-start justify-between gap-4 px-4 pt-4">
      <div>
        <p class="micro-label">Masuk hari ini</p>
        <Money :amount="total" size="xl" class="mt-1" />
      </div>
      <StatusPill :tone="count > 0 ? 'paid' : 'neutral'" dot>
        {{ count }} transaksi
      </StatusPill>
    </div>

    <div class="mt-3.5 grid grid-cols-2 divide-x divide-hairline border-t border-hairline text-[11.5px]">
      <div class="flex items-center gap-2 px-4 py-2.5 text-muted-foreground">
        <BellRing class="size-3.5" :class="listenerEnabled ? 'text-paid' : 'text-review'" />
        <span class="truncate">{{ listenerEnabled ? 'Notifikasi aktif' : 'Notifikasi mati' }}</span>
      </div>
      <div class="flex items-center gap-2 px-4 py-2.5 text-muted-foreground">
        <Volume2 class="size-3.5" />
        <span class="truncate">{{ engine === 'piper' ? 'Suara Piper' : 'Suara sistem' }}</span>
      </div>
    </div>
  </section>
</template>
