<script setup lang="ts">
import { ReceiptText } from '@lucide/vue'
import type { TransactionFilter } from '~/composables/useTransactionReview'
import type { Transaction } from '~/lib/types'

const props = defineProps<{
  groups: Array<{ label: string; items: Transaction[] }>
  filter: TransactionFilter
}>()

const emit = defineEmits<{ open: [item: Transaction] }>()

const emptyTitle = computed(() => {
  if (props.filter === 'review') return 'Tidak ada yang perlu ditinjau'
  if (props.filter === 'paid') return 'Belum ada pembayaran lunas'
  return 'Belum ada riwayat'
})

const emptyDescription = computed(() => {
  if (props.filter === 'review') return 'Semua notifikasi sudah jelas. Kerja bagus.'
  if (props.filter === 'paid') {
    return 'Transaksi yang diumumkan atau cocok QRIS akan muncul di sini.'
  }
  return 'Pembayaran yang diumumkan atau perlu ditinjau akan muncul di sini.'
})

function paidTotal(items: Transaction[]): number {
  return items
    .filter((item) => item.status === 'announced' || item.status === 'linked')
    .reduce((sum, item) => sum + item.amount, 0)
}
</script>

<template>
  <div class="mt-4 pb-6 md:mt-0 md:pb-0">
    <div v-if="groups.length" class="space-y-4 px-5 md:px-0">
      <section v-for="group in groups" :key="group.label">
        <div class="flex items-center justify-between gap-3 px-1">
          <h2 class="text-[13px] font-semibold">{{ group.label }}</h2>
          <div class="flex items-center gap-2">
            <Money :amount="paidTotal(group.items)" size="sm" tone="paid" />
            <span class="text-[10.5px] text-muted-foreground">{{ group.items.length }} entri</span>
          </div>
        </div>
        <div class="mt-1.5 overflow-hidden rounded-card bg-surface shadow-card">
          <div class="divide-y divide-hairline">
            <TransactionItem
              v-for="item in group.items"
              :key="item.id"
              :transaction="item"
              show-chevron
              @click="emit('open', item)"
            />
          </div>
        </div>
      </section>
    </div>

    <EmptyState
      v-else
      :title="emptyTitle"
      :description="emptyDescription"
    >
      <template #icon>
        <ReceiptText class="size-5" />
      </template>
      <Button variant="outline" size="sm" @click="navigateTo('/dev')">Buka simulator</Button>
    </EmptyState>
  </div>
</template>
