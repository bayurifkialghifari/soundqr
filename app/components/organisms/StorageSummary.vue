<script setup lang="ts">
defineProps<{
  counts: { transactions: number; qris: number; sources: number; charges: number }
}>()

const cards = [
  { key: 'transactions', label: 'Transaksi' },
  { key: 'qris', label: 'QRIS' },
  { key: 'sources', label: 'Sumber' },
  { key: 'charges', label: 'Tagihan QRIS' },
] as const
</script>

<template>
  <section class="grid grid-cols-2 gap-2">
    <div
      v-for="card in cards"
      :key="card.key"
      class="rounded-card border border-hairline bg-surface p-3.5"
    >
      <p class="micro-label">{{ card.label }}</p>
      <p class="font-tabular mt-1 text-[22px] font-semibold">{{ counts[card.key] }}</p>
    </div>
  </section>
</template>
