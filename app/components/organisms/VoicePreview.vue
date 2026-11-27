<script setup lang="ts">
import { Play, Volume2 } from '@lucide/vue'

defineProps<{ speaking: boolean }>()

const emit = defineEmits<{ test: [amount: number]; custom: []; stop: [] }>()

const amounts = [1_000, 50_000, 1_250_000]
</script>

<template>
  <section class="rounded-card bg-surface p-4 shadow-card">
    <div class="flex items-center gap-3">
      <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-cta/10 text-cta">
        <Volume2 class="size-[18px]" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[13px] font-semibold">Pratinjau</p>
        <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">
          Dengarkan hasil sebelum dipakai di kasir.
        </p>
      </div>
      <Button size="sm" @click="emit('custom')">
        <Play class="size-4" />
        Putar
      </Button>
    </div>
    <div class="mt-3 flex flex-wrap gap-1.5">
      <button
        v-for="amount in amounts"
        :key="amount"
        type="button"
        class="rounded-full bg-raised px-3 py-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        @click="emit('test', amount)"
      >
        Rp{{ amount.toLocaleString('id-ID') }}
      </button>
      <button
        v-if="speaking"
        type="button"
        class="rounded-full bg-danger-soft px-3 py-1.5 text-[11.5px] font-medium text-danger"
        @click="emit('stop')"
      >
        Hentikan
      </button>
    </div>
  </section>
</template>
