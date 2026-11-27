<script setup lang="ts">
import { ChevronRight, QrCode } from '@lucide/vue'
import { formatNumber } from '~/lib/format'

const props = defineProps<{
  amount: number
  feeLabel: string
  disabled?: boolean
  quickAmounts: number[]
}>()

const emit = defineEmits<{
  digit: [value: string]
  backspace: []
  preset: [value: number]
  clear: []
  fee: []
  create: []
}>()
</script>

<template>
  <section class="rounded-xl border border-hairline bg-surface">
    <div class="flex items-center justify-between px-4 pt-3.5">
      <p class="micro-label">Nominal</p>
      <button
        type="button"
        class="flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
        @click="emit('fee')"
      >
        Biaya: {{ feeLabel }}
        <ChevronRight class="size-3.5" />
      </button>
    </div>

    <div class="flex min-h-[58px] items-baseline px-4 pb-1">
      <Money
        :amount="amount"
        size="display"
        :tone="amount > 0 ? 'default' : 'muted'"
        :class="amount > 0 ? '' : 'opacity-40'"
      />
      <span class="mb-1 ml-1 inline-block h-6 w-[2px] animate-pulse bg-paid" aria-hidden="true" />
    </div>

    <div class="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3.5">
      <button
        v-for="preset in quickAmounts"
        :key="preset"
        type="button"
        class="shrink-0 rounded-full border border-hairline px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:border-ink hover:text-foreground"
        @click="emit('preset', preset)"
      >
        {{ formatNumber(preset) }}
      </button>
      <button
        v-if="amount > 0"
        type="button"
        class="shrink-0 rounded-full border border-hairline px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
        @click="emit('clear')"
      >
        Hapus
      </button>
    </div>
  </section>

  <AmountKeypad :disabled="disabled" @digit="emit('digit', $event)" @backspace="emit('backspace')" />

  <Button
    size="lg"
    class="w-full"
    :disabled="disabled || amount < 1"
    @click="emit('create')"
  >
    <QrCode class="size-4" />
    {{ amount > 0 ? `Buat QRIS · Rp${formatNumber(amount)}` : 'Buat QRIS' }}
  </Button>
</template>
