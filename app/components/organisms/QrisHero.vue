<script setup lang="ts">
import { ArrowLeft, Plus } from '@lucide/vue'

const emit = defineEmits<{ add: []; back: [] }>()
</script>

<template>
  <section class="hero-band relative overflow-hidden bg-brand-gradient px-5 md:px-8">
    <span class="absolute -top-16 -right-12 size-52 rounded-full bg-white/10" aria-hidden="true" />
    <span class="absolute -bottom-24 -left-16 size-56 rounded-full bg-white/5" aria-hidden="true" />
    <span class="absolute top-20 right-20 size-2 rounded-full bg-[#ffd166]" aria-hidden="true" />

    <header class="relative flex items-start gap-3">
      <button
        type="button"
        class="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        aria-label="Kembali"
        @click="emit('back')"
      >
        <ArrowLeft class="size-4" />
      </button>

      <div class="min-w-0 flex-1">
        <p class="text-[9.5px] font-semibold tracking-[0.16em] text-white/60 uppercase">QRIS</p>
        <h1 class="mt-0.5 truncate text-[22px] leading-tight font-semibold tracking-tight text-white">
          QRIS saya
        </h1>
        <p class="mt-1 text-[12px] leading-5 text-white/70">
          Satu QRIS utama untuk nominal dinamis.
        </p>
      </div>

      <button
        type="button"
        class="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        aria-label="Tambah QRIS"
        @click="emit('add')"
      >
        <Plus class="size-[18px]" />
      </button>
    </header>
  </section>
</template>
