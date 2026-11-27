<script setup lang="ts">
import { RotateCcw } from '@lucide/vue'

defineProps<{
  total: number
  count: number
  loading: boolean
}>()

const emit = defineEmits<{ refresh: [] }>()
</script>

<template>
  <section
    class="relative overflow-hidden bg-brand-gradient px-5 pt-[calc(0.9rem+env(safe-area-inset-top))] pb-16 md:px-8"
  >
    <span class="absolute -top-20 -right-14 size-56 rounded-full bg-white/10" aria-hidden="true" />
    <span class="absolute -bottom-28 -left-20 size-64 rounded-full bg-white/5" aria-hidden="true" />

    <header class="relative flex items-start justify-between gap-3">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <AppLogo :size="28" tone="paper" />
          <p class="text-[9.5px] font-semibold tracking-[0.16em] text-white/60 uppercase">
            SoundQR
          </p>
        </div>
        <h1 class="mt-3 text-[26px] leading-tight font-semibold tracking-tight text-white">
          Riwayat
        </h1>
        <p class="mt-1 text-[12px] leading-5 text-white/70">
          Semua notifikasi yang pernah dibaca.
        </p>
      </div>

      <button
        type="button"
        class="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        aria-label="Muat ulang"
        @click="emit('refresh')"
      >
        <RotateCcw class="size-[18px]" :class="loading ? 'animate-spin' : ''" />
      </button>
    </header>

    <div class="relative mt-6">
      <p class="text-[10px] font-semibold tracking-[0.14em] text-white/60 uppercase">
        Masuk hari ini
      </p>
      <Money :amount="total" size="display" class="mt-1 text-white" />
      <div class="mt-2 flex items-center gap-2.5">
        <span class="rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-medium text-white">
          {{ count }} transaksi
        </span>
      </div>
    </div>
  </section>
</template>
