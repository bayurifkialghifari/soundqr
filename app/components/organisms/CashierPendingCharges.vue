<script setup lang="ts">
import { ChevronRight, Clock, Maximize2, QrCode, Store } from '@lucide/vue'
import type { QrisCharge, QrisProfile } from '~/lib/types'

defineProps<{
  primary: QrisProfile | null
  charges: QrisCharge[]
}>()

const emit = defineEmits<{ open: [charge: QrisCharge] }>()

function remainingLabel(charge: QrisCharge): string {
  if (!charge.expiresAt) return '—'
  const seconds = Math.max(0, Math.floor((charge.expiresAt - Date.now()) / 1_000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
</script>

<template>
  <button
    type="button"
    class="flex w-full items-center gap-2.5 rounded-lg px-1 py-0.5 text-left"
    @click="navigateTo('/setelan/qris')"
  >
    <span class="grid size-8 shrink-0 place-items-center rounded-md bg-raised text-muted-foreground">
      <Store class="size-4" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block text-[10.5px] tracking-wider text-muted-foreground uppercase">QRIS utama</span>
      <span class="block truncate text-[12.5px] font-medium">
        {{ primary ? primary.label : 'Belum ada QRIS' }}
      </span>
    </span>
    <ChevronRight class="size-4 shrink-0 text-muted-foreground" />
  </button>

  <section v-if="charges.length" class="rounded-xl border border-hairline bg-surface">
    <div class="flex items-center justify-between px-4 pt-3.5">
      <p class="micro-label">Menunggu pembayaran</p>
      <StatusPill tone="review" dot>{{ charges.length }}</StatusPill>
    </div>
    <div class="mt-2 divide-y divide-hairline">
      <button
        v-for="charge in charges.slice(0, 3)"
        :key="charge.id"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-raised/50"
        @click="emit('open', charge)"
      >
        <span class="grid size-9 place-items-center rounded-md border border-hairline bg-white">
          <QrCode class="size-4 text-ink" />
        </span>
        <span class="min-w-0 flex-1">
          <Money :amount="charge.amount" size="md" />
          <span class="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock class="size-3" />
            {{ remainingLabel(charge) }} lagi
          </span>
        </span>
        <Maximize2 class="size-4 text-muted-foreground" />
      </button>
    </div>
  </section>
</template>
