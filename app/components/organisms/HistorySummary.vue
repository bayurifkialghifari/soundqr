<script setup lang="ts">
import { ReceiptText } from '@lucide/vue'

defineProps<{
  todayTotal: number
  todayCount: number
  reviewCount: number
}>()
</script>

<template>
  <BentoGrid>
    <BentoTile tone="dark" padding="sm" class="flex min-h-[104px] flex-col justify-between">
      <TileLabel invert>Masuk hari ini</TileLabel>
      <div>
        <Money :amount="todayTotal" size="lg" />
        <p class="mt-1 text-[10.5px] text-paper/55">{{ todayCount }} transaksi</p>
      </div>
    </BentoTile>

    <BentoTile
      :tone="reviewCount > 0 ? 'review' : 'surface'"
      padding="sm"
      class="flex min-h-[104px] flex-col justify-between"
    >
      <div class="flex items-center justify-between">
        <ReceiptText class="size-4" :class="reviewCount > 0 ? 'text-review' : 'text-muted-foreground'" />
        <StatusDot :tone="reviewCount > 0 ? 'review' : 'paid'">
          {{ reviewCount > 0 ? 'Tinjau' : 'Bersih' }}
        </StatusDot>
      </div>
      <div>
        <p class="text-[13px] font-semibold">Perlu tinjau</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">
          {{ reviewCount > 0 ? reviewCount + ' notifikasi' : 'Tidak ada antrean' }}
        </p>
      </div>
    </BentoTile>
  </BentoGrid>
</template>
