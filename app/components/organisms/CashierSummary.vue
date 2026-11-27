<script setup lang="ts">
defineProps<{
  total: number
  count: number
}>()
</script>

<template>
  <BentoTile span="wide" tone="dark" padding="md" class="flex min-h-[148px] flex-col justify-between">
    <div class="flex items-start justify-between gap-3">
      <TileLabel invert>Masuk hari ini</TileLabel>
      <span class="rounded-full bg-paper/10 px-2 py-0.5 text-[10.5px] font-medium text-paper/75">
        {{ count }} transaksi
      </span>
    </div>

    <div class="flex items-end justify-between gap-3">
      <Money :amount="total" size="display" />
      <p class="pb-1.5 text-[10.5px] leading-4 text-paper/55">Diperbarui otomatis</p>
    </div>
  </BentoTile>
</template>
