<script setup lang="ts">
import { ChevronRight, Plus, QrCode } from '@lucide/vue'
import type { Component } from 'vue'

defineProps<{
  total: number
  count: number
  merchantName: string
  hasProfile: boolean
  themeIcon: Component
}>()

const emit = defineEmits<{
  theme: []
  show: []
  amount: []
}>()
</script>

<template>
  <section class="hero-band relative overflow-hidden bg-brand-gradient px-5 md:px-8">
    <span class="absolute -top-20 -right-14 size-56 rounded-full bg-white/10" aria-hidden="true" />
    <span class="absolute -bottom-28 -left-20 size-64 rounded-full bg-white/5" aria-hidden="true" />
    <span class="absolute top-24 right-10 size-2.5 rounded-full bg-[#ffd166]" aria-hidden="true" />
    <span class="absolute top-32 right-20 size-1.5 rounded-full bg-white/40" aria-hidden="true" />

    <header class="relative flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-start gap-2.5">
        <AppLogo :size="30" tone="paper" />
        <div class="min-w-0">
          <p class="text-[9.5px] font-semibold tracking-[0.16em] text-white/60 uppercase">
            SoundQR
          </p>
          <h1 class="mt-0.5 text-[22px] leading-tight font-semibold tracking-tight text-white">
            Kasir
          </h1>
          <p class="mt-1 truncate text-[12px] leading-5 text-white/70">{{ merchantName }}</p>
        </div>
      </div>

      <button
        type="button"
        class="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        aria-label="Ganti tema"
        @click="emit('theme')"
      >
        <component :is="themeIcon" class="size-[18px]" />
      </button>
    </header>
  </section>

  <div class="relative -mt-12 px-5 md:px-8">
    <div class="rounded-2xl bg-surface p-2 shadow-float">
      <div class="flex items-center justify-between gap-3 px-2 pt-1 pb-2.5">
        <div class="min-w-0">
          <p class="micro-label">Masuk hari ini</p>
          <Money :amount="total" size="lg" class="mt-0.5" />
        </div>

        <NuxtLink
          to="/riwayat"
          class="flex shrink-0 items-center gap-0.5 rounded-full bg-raised/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-ink"
        >
          {{ count }} transaksi
          <ChevronRight class="size-3" />
        </NuxtLink>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          class="flex items-center gap-2.5 rounded-xl bg-brand-soft/70 px-3 py-2.5 text-left transition-transform active:scale-[0.98]"
          @click="emit('show')"
        >
          <span class="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-paper">
            <QrCode class="size-[18px]" />
          </span>
          <span class="min-w-0">
            <span class="block truncate text-[12px] leading-tight font-semibold">
              {{ hasProfile ? 'Tunjukkan QRIS' : 'Tambah QRIS' }}
            </span>
            <span class="mt-0.5 block truncate text-[10px] text-muted-foreground">Kode statis</span>
          </span>
        </button>

        <button
          type="button"
          class="flex items-center gap-2.5 rounded-xl bg-cta/10 px-3 py-2.5 text-left transition-transform active:scale-[0.98]"
          @click="emit('amount')"
        >
          <span class="grid size-9 shrink-0 place-items-center rounded-full bg-cta text-white">
            <Plus class="size-[18px]" />
          </span>
          <span class="min-w-0">
            <span class="block truncate text-[12px] leading-tight font-semibold">Buat nominal</span>
            <span class="mt-0.5 block truncate text-[10px] text-muted-foreground">QRIS dinamis</span>
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
