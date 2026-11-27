<script setup lang="ts">
import { ReceiptText } from '@lucide/vue'
import type { TransactionFilter } from '~/composables/useTransactionReview'

defineProps<{
  filters: ReadonlyArray<{ id: TransactionFilter; label: string }>
  reviewCount: number
}>()

const filter = defineModel<TransactionFilter>('filter', { required: true })
</script>

<template>
  <div>
    <div class="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
      <button
        v-for="item in filters"
        :key="item.id"
        type="button"
        class="shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors"
        :class="
          filter === item.id
            ? 'bg-cta text-white shadow-card'
            : 'bg-surface text-muted-foreground hover:text-ink'
        "
        @click="filter = item.id"
      >
        {{ item.label }}
        <span
          v-if="item.id === 'review' && reviewCount > 0"
          class="ml-1"
          :class="filter === item.id ? 'text-white/80' : 'text-review'"
        >
          {{ reviewCount }}
        </span>
      </button>
    </div>

    <div
      v-if="reviewCount > 0 && filter !== 'review'"
      class="mt-2.5 flex items-center gap-2.5 rounded-xl border border-review/30 bg-review-soft px-3.5 py-2.5"
    >
      <ReceiptText class="size-4 shrink-0 text-review" />
      <p class="flex-1 text-[11.5px] leading-4 text-review">
        {{ reviewCount }} notifikasi butuh tinjauan manual.
      </p>
      <button type="button" class="text-[11.5px] font-semibold text-review" @click="filter = 'review'">
        Lihat
      </button>
    </div>
  </div>
</template>
