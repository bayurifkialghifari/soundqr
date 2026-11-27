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
  <BentoTile span="wide" padding="sm">
    <div class="flex items-center justify-between">
      <TileLabel>Nominal</TileLabel>
      <button
        type="button"
        class="flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
        @click="emit('fee')"
      >
        Biaya: {{ feeLabel }}
        <ChevronRight class="size-3.5" />
      </button>
    </div>

    <div class="mt-1 flex min-h-[56px] items-baseline">
      <Money
        :amount="amount"
        size="display"
        :tone="amount > 0 ? 'default' : 'muted'"
        :class="amount > 0 ? '' : 'opacity-40'"
      />
      <span class="mb-1 ml-1 inline-block h-6 w-[2px] animate-pulse bg-paid" aria-hidden="true" />
    </div>

    <div class="no-scrollbar -mx-0.5 mt-1 flex gap-1.5 overflow-x-auto px-0.5 pb-0.5">
      <button
        v-for="preset in quickAmounts"
        :key="preset"
        type="button"
        class="shrink-0 rounded-full border border-hairline bg-paper px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:border-ink hover:text-foreground"
        @click="emit('preset', preset)"
      >
        {{ formatNumber(preset) }}
      </button>
      <button
        v-if="amount > 0"
        type="button"
        class="shrink-0 rounded-full border border-hairline bg-paper px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
        @click="emit('clear')"
      >
        Hapus
      </button>
    </div>
  </BentoTile>

  <BentoTile span="wide" padding="sm">
    <AmountKeypad :disabled="disabled" @digit="emit('digit', $event)" @backspace="emit('backspace')" />
  </BentoTile>

  <BentoTile
    span="wide"
    tone="dark"
    as="button"
    padding="sm"
    class="flex min-h-[60px] items-center justify-between gap-3 disabled:opacity-40"
    :disabled="disabled || amount < 1"
    @click="emit('create')"
  >
    <span class="flex items-center gap-2.5 text-[14px] font-semibold">
      <span class="grid size-8 place-items-center rounded-lg bg-paper/10">
        <QrCode class="size-4" />
      </span>
      Buat QRIS
    </span>
    <Money v-if="amount > 0" :amount="amount" size="md" class="text-paper" />
  </BentoTile>
</template>
