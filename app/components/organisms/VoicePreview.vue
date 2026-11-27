<script setup lang="ts">
import { Play } from '@lucide/vue'

defineProps<{ speaking: boolean }>()

const emit = defineEmits<{ test: [amount: number]; custom: []; stop: [] }>()

const amounts = [1_000, 50_000, 1_250_000]
</script>

<template>
  <section class="rounded-card border border-hairline bg-surface p-4">
    <div class="flex items-center justify-between gap-3">
      <div>
        <p class="micro-label">Pratinjau</p>
        <p class="mt-1 text-[12.5px] leading-5 text-muted-foreground">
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
        class="rounded-full border border-hairline px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground hover:border-ink hover:text-foreground"
        @click="emit('test', amount)"
      >
        Rp{{ amount.toLocaleString('id-ID') }}
      </button>
      <button
        v-if="speaking"
        type="button"
        class="rounded-full border border-danger/30 px-2.5 py-1 text-[11.5px] font-medium text-danger"
        @click="emit('stop')"
      >
        Hentikan
      </button>
    </div>
  </section>
</template>
