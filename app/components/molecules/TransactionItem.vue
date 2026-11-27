<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { formatTime } from '~/lib/format'
import { statusMeta } from '~/lib/status'
import type { Transaction } from '~/lib/types'

const props = withDefaults(
  defineProps<{
    transaction: Transaction
    showChevron?: boolean
    dense?: boolean
  }>(),
  { showChevron: false, dense: false }
)

const meta = computed(() => statusMeta(props.transaction.status))
</script>

<template>
  <button
    type="button"
    class="flex w-full items-center gap-3 px-4 text-left transition-colors hover:bg-raised/50 active:bg-raised/70"
    :class="props.dense ? 'py-2.5' : 'py-3'"
  >
    <div class="w-10 shrink-0">
      <span class="font-tabular block text-[11px] leading-4 text-muted-foreground">
        {{ formatTime(props.transaction.capturedAt) }}
      </span>
      <span
        class="mt-1 block size-1.5 rounded-full"
        :class="{
          'bg-paid': meta.tone === 'paid',
          'bg-review': meta.tone === 'review',
          'bg-danger': meta.tone === 'danger',
          'bg-muted-foreground/50': meta.tone === 'neutral' || meta.tone === 'ink',
        }"
      />
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex items-baseline justify-between gap-3">
        <span class="truncate text-[13.5px] font-medium">
          {{ props.transaction.sourceLabel }}
        </span>
        <Money :amount="props.transaction.amount" size="md" />
      </div>
      <div class="mt-0.5 flex items-center justify-between gap-3">
        <span class="truncate text-[11.5px] text-muted-foreground">
          <template v-if="props.transaction.sender">{{ props.transaction.sender }}</template>
          <template v-else>{{ props.transaction.kind === 'qris' ? 'QRIS' : 'Notifikasi masuk' }}</template>
        </span>
        <StatusPill :tone="meta.tone" class="shrink-0">
          {{ meta.label }}
        </StatusPill>
      </div>
    </div>

    <ChevronRight v-if="props.showChevron" class="size-4 shrink-0 text-muted-foreground/60" />
  </button>
</template>
