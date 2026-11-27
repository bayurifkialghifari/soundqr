<script setup lang="ts">
import { ChevronDown, CircleHelp } from '@lucide/vue'

const open = ref(false)

const facts = [
  {
    art: 'store',
    title: 'Notifikasi masuk otomatis',
    text: 'DANA, GoPay, ShopeePay, dan aplikasi bank.',
  },
  {
    art: 'money',
    title: 'Nominal diumumkan',
    text: 'Terdengar jelas tanpa menatap HP terus.',
  },
  {
    art: 'scan',
    title: 'Tetap di perangkat',
    text: 'Tanpa internet, tanpa mengirim data.',
  },
] as const

const apps = ['dana', 'gopay', 'shopeepay', 'bca'] as const
</script>

<template>
  <div class="flex flex-col">
    <h1 class="text-[27px] leading-[1.1] font-bold tracking-[-0.03em] text-balance">
      Jadi praktis dengan SoundQR.
    </h1>
    <p class="mt-2 text-[12.5px] leading-[1.55] text-muted-foreground">
      Notifikasi pembayaran dibacakan dengan suara, langsung dari HP ini.
    </p>

    <div class="mt-5 space-y-4">
      <div v-for="fact in facts" :key="fact.title" class="flex items-center gap-3">
        <FeatureArt :name="fact.art" class="shrink-0" />
        <div class="min-w-0">
          <p class="text-[13.5px] leading-tight font-semibold">{{ fact.title }}</p>
          <p class="mt-1 text-[11.5px] leading-[1.45] text-muted-foreground">{{ fact.text }}</p>
        </div>
      </div>
    </div>

    <button
      type="button"
      class="mt-5 flex w-full items-center gap-3 rounded-2xl border border-hairline bg-surface px-3.5 py-3 text-left"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
        <CircleHelp class="size-[18px]" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[12.5px] leading-tight font-semibold">Lihat info selengkapnya</span>
        <span class="mt-0.5 block text-[11px] text-muted-foreground">
          Cara kerja pembacaan notifikasi
        </span>
      </span>
      <ChevronDown
        class="size-4 shrink-0 text-muted-foreground transition-transform"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <p v-if="open" class="mt-2.5 rounded-2xl bg-surface-strong px-3.5 py-3 text-[11.5px] leading-[1.55] text-muted-foreground">
      SoundQR membaca notifikasi dari aplikasi pembayaran yang kamu izinkan, mengambil nominalnya,
      lalu membacakannya. Semua data transaksi disimpan di HP ini dan tidak dikirim ke mana pun.
    </p>

    <div class="mt-4 flex items-center gap-3 rounded-2xl bg-surface-strong px-3.5 py-2.5">
      <span class="shrink-0 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
        Mendukung
      </span>
      <div class="flex items-center gap-2">
        <BrandMark v-for="app in apps" :key="app" :id="app" :label="app" :size="22" />
        <span class="text-[11px] font-medium text-muted-foreground">+ lain</span>
      </div>
    </div>
  </div>
</template>
