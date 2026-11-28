<script setup lang="ts">
import { RotateCcw } from '@lucide/vue'

defineProps<{ loading: boolean }>()

const emit = defineEmits<{ refresh: [] }>()
</script>

<template>
  <section class="hero-band relative overflow-hidden bg-brand-gradient px-5 md:px-8">
    <span class="absolute -top-20 -right-14 size-56 rounded-full bg-white/10" aria-hidden="true" />
    <span class="absolute -bottom-28 -left-20 size-64 rounded-full bg-white/5" aria-hidden="true" />

    <header class="relative flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-start gap-2.5">
        <AppLogo :size="30" tone="paper" />
        <div class="min-w-0">
          <p class="text-[9.5px] font-semibold tracking-[0.16em] text-white/60 uppercase">
            SoundQR
          </p>
          <h1 class="mt-0.5 text-[22px] leading-tight font-semibold tracking-tight text-white">
            Riwayat
          </h1>
          <p class="mt-1 text-[12px] leading-5 text-white/70">
            Semua notifikasi yang pernah dibaca.
          </p>
        </div>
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
  </section>
</template>
