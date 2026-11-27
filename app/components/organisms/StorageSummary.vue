<script setup lang="ts">
import { BellRing, QrCode, ReceiptText, ScanLine } from '@lucide/vue'
import type { Component } from 'vue'

defineProps<{
  counts: { transactions: number; qris: number; sources: number; charges: number }
}>()

const cards: Array<{
  key: 'transactions' | 'qris' | 'sources' | 'charges'
  label: string
  icon: Component
  tone: string
}> = [
  { key: 'transactions', label: 'Transaksi', icon: ReceiptText, tone: 'bg-paid-soft text-paid' },
  { key: 'qris', label: 'QRIS', icon: QrCode, tone: 'bg-blue-soft text-blue' },
  { key: 'sources', label: 'Sumber', icon: BellRing, tone: 'bg-cta/10 text-cta' },
  { key: 'charges', label: 'Tagihan QRIS', icon: ScanLine, tone: 'bg-violet-soft text-violet' },
]
</script>

<template>
  <section class="grid grid-cols-2 gap-2.5 md:grid-cols-4">
    <div v-for="card in cards" :key="card.key" class="rounded-card bg-surface p-3.5 shadow-card">
      <div class="flex items-center justify-between">
        <p class="micro-label">{{ card.label }}</p>
        <span class="grid size-7 place-items-center rounded-lg" :class="card.tone">
          <component :is="card.icon" class="size-3.5" />
        </span>
      </div>
      <p class="font-tabular mt-2 text-[22px] leading-none font-semibold">{{ counts[card.key] }}</p>
    </div>
  </section>
</template>
