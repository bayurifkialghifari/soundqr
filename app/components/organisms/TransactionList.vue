<script setup lang="ts">
import { ReceiptText } from '@lucide/vue'
import type { TransactionFilter } from '~/composables/useTransactionReview'
import type { Transaction } from '~/lib/types'

defineProps<{
  groups: Array<{ label: string; items: Transaction[] }>
  filter: TransactionFilter
}>()

const emit = defineEmits<{ open: [item: Transaction] }>()
</script>

<template>
  <div class="mt-4 pb-6">
    <div v-if="groups.length" class="space-y-5">
      <section v-for="group in groups" :key="group.label">
        <div class="flex items-center justify-between px-5">
          <h2 class="micro-label">{{ group.label }}</h2>
          <span class="text-[10.5px] text-muted-foreground">{{ group.items.length }} entri</span>
        </div>
        <div class="mt-1.5 divide-y divide-hairline border-y border-hairline bg-surface">
          <TransactionItem
            v-for="item in group.items"
            :key="item.id"
            :transaction="item"
            show-chevron
            @click="emit('open', item)"
          />
        </div>
      </section>
    </div>

    <EmptyState
      v-else
      :title="filter === 'review' ? 'Tidak ada yang perlu ditinjau' : 'Belum ada riwayat'"
      :description="
        filter === 'review'
          ? 'Semua notifikasi sudah jelas. Kerja bagus.'
          : 'Pembayaran yang diumumkan atau perlu ditinjau akan muncul di sini.'
      "
    >
      <template #icon>
        <ReceiptText class="size-5" />
      </template>
      <Button variant="outline" size="sm" @click="navigateTo('/dev')">Buka simulator</Button>
    </EmptyState>
  </div>
</template>
