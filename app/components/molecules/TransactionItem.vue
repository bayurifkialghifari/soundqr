<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { brandFor } from '~/lib/brand'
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
const brand = computed(() => brandFor(props.transaction.sourcePackage, props.transaction.sourceLabel))
const paid = computed(() => meta.value.tone === 'paid')
</script>

<template>
  <button
    type="button"
    class="flex w-full items-center gap-3 px-4 text-left transition-colors hover:bg-raised/50 active:bg-raised/70"
    :class="props.dense ? 'py-2.5' : 'py-3'"
  >
    <BrandMark
      v-if="brand"
      :id="brand"
      :label="props.transaction.sourceLabel"
      :size="36"
    />
    <span
      v-else
      class="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-[11px] font-bold text-brand uppercase"
      aria-hidden="true"
    >
      {{ props.transaction.sourceLabel.slice(0, 2) }}
    </span>

    <div class="min-w-0 flex-1">
      <div class="flex items-baseline justify-between gap-2">
        <span class="truncate text-[13px] font-semibold">
          {{ props.transaction.sourceLabel }}
        </span>
        <Money
          :amount="props.transaction.amount"
          size="md"
          :tone="paid ? 'paid' : 'default'"
          :sign="paid ? 'plus' : 'none'"
        />
      </div>
      <div class="mt-0.5 flex items-center justify-between gap-2">
        <span class="truncate text-[11px] text-muted-foreground">
          {{ formatTime(props.transaction.capturedAt) }}
          <template v-if="props.transaction.sender"> · {{ props.transaction.sender }}</template>
          <template v-else> · {{ props.transaction.kind === 'qris' ? 'QRIS' : 'Notifikasi' }}</template>
        </span>
        <span
          v-if="!paid"
          class="shrink-0 text-[10px] font-medium"
          :class="meta.tone === 'review' ? 'text-review' : 'text-muted-foreground'"
        >
          {{ meta.label }}
        </span>
      </div>
    </div>

    <ChevronRight v-if="props.showChevron" class="size-4 shrink-0 text-muted-foreground/60" />
  </button>
</template>
