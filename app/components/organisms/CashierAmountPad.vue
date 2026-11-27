<script setup lang="ts">
import { ChevronRight, QrCode, X } from '@lucide/vue'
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

const inactive = computed(() => props.disabled || props.amount < 1)
</script>

<template>
  <div class="overflow-hidden rounded-card bg-surface shadow-card">
    <div class="px-4 pt-4">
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

      <div class="mt-1 flex min-h-[54px] items-end justify-between gap-3">
        <div class="flex min-w-0 items-baseline">
          <Money
            :amount="amount"
            size="display"
            :tone="amount > 0 ? 'default' : 'muted'"
            :class="amount > 0 ? '' : 'opacity-40'"
          />
          <span class="mb-1.5 ml-1 inline-block h-6 w-[2px] animate-pulse bg-cta" aria-hidden="true" />
        </div>

        <button
          v-if="amount > 0"
          type="button"
          class="mb-1 flex shrink-0 items-center gap-1 rounded-full bg-surface-strong px-3 py-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-ink"
          @click="emit('clear')"
        >
          <X class="size-3.5" />
          Hapus
        </button>
      </div>

      <div class="no-scrollbar -mx-0.5 mt-1 flex gap-1.5 overflow-x-auto px-0.5 pb-0.5">
        <button
          v-for="preset in quickAmounts"
          :key="preset"
          type="button"
          class="shrink-0 rounded-full bg-surface-strong px-3 py-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-ink"
          @click="emit('preset', preset)"
        >
          {{ formatNumber(preset) }}
        </button>
      </div>
    </div>

    <div class="mt-3 px-3">
      <AmountKeypad
        :disabled="disabled"
        @digit="emit('digit', $event)"
        @backspace="emit('backspace')"
      />
    </div>

    <div class="p-3">
      <Button class="h-12 w-full rounded-xl text-[15px]" :disabled="inactive" @click="emit('create')">
        <QrCode class="size-4" />
        Buat QRIS
      </Button>
      <p v-if="inactive" class="mt-2 text-center text-[10.5px] text-muted-foreground">
        Masukkan nominal untuk membuat QRIS dinamis.
      </p>
    </div>
  </div>
</template>
