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
  <BentoTile
    as="button"
    padding="sm"
    class="flex min-h-[96px] flex-col justify-between border-0 shadow-card hover:bg-raised/40"
    @click="navigateTo('/setelan/qris')"
  >
    <div class="flex items-center justify-between">
      <Store class="size-4 text-muted-foreground" />
      <QrisBadge v-if="primary" />
    </div>
    <div class="min-w-0">
      <p class="truncate text-[13px] font-semibold">
        {{ primary ? primary.label : 'Belum ada QRIS' }}
      </p>
      <p class="mt-0.5 truncate text-[11px] text-muted-foreground">
        {{ primary ? primary.merchantCity : 'Tambahkan di setelan' }}
      </p>
    </div>
  </BentoTile>

  <BentoTile
    as="button"
    padding="sm"
    class="flex min-h-[96px] flex-col justify-between border-0 shadow-card hover:bg-raised/40"
    @click="charges.length ? emit('open', charges[0]!) : navigateTo('/setelan/qris')"
  >
    <div class="flex items-center justify-between">
      <Clock class="size-4" :class="charges.length ? 'text-review' : 'text-muted-foreground'" />
      <StatusDot v-if="charges.length" tone="review">{{ charges.length }} aktif</StatusDot>
    </div>
    <div>
      <p class="text-[13px] font-semibold">Menunggu</p>
      <p class="mt-0.5 text-[11px] text-muted-foreground">
        {{ charges.length ? 'Ketuk untuk membuka' : 'Belum ada tagihan' }}
      </p>
    </div>
  </BentoTile>

  <BentoTile v-if="charges.length" span="wide" padding="none" class="border-0 shadow-card">
    <div class="flex items-center justify-between px-3.5 pt-3">
      <TileLabel>Menunggu pembayaran</TileLabel>
      <span class="text-[10.5px] font-medium text-muted-foreground">{{ charges.length }} tagihan</span>
    </div>
    <div class="mt-2 divide-y divide-hairline">
      <button
        v-for="charge in charges.slice(0, 3)"
        :key="charge.id"
        type="button"
        class="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-raised/50"
        @click="emit('open', charge)"
      >
        <span class="grid size-9 place-items-center rounded-lg border border-hairline bg-surface-strong">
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
  </BentoTile>
</template>
