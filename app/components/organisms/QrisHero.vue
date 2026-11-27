<script setup lang="ts">
import { ArrowLeft, Plus } from '@lucide/vue'

defineProps<{ count: number }>()

const emit = defineEmits<{ add: []; back: [] }>()
</script>

<template>
  <section
    class="relative overflow-hidden bg-brand-gradient px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-14"
  >
    <span class="absolute -top-16 -right-12 size-52 rounded-full bg-white/10" aria-hidden="true" />
    <span class="absolute -bottom-24 -left-16 size-56 rounded-full bg-white/5" aria-hidden="true" />
    <span class="absolute top-20 right-20 size-2 rounded-full bg-[#ffd166]" aria-hidden="true" />

    <header class="relative flex items-center gap-3">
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

    <p class="relative mt-2 text-[12px] leading-5 text-white/70">
      Satu QRIS utama dipakai untuk nominal dinamis.
    </p>

    <div class="relative mt-3 flex flex-wrap gap-1.5">
      <span class="rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-medium text-white">
        {{ count }} tersimpan
      </span>
      <span class="rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-medium text-white/80">
        Statis & dinamis
      </span>
    </div>
  </section>
</template>
