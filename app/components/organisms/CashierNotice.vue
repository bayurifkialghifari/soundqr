<script setup lang="ts">
import { BellRing, MonitorSmartphone, RefreshCw, Volume2 } from '@lucide/vue'

const props = defineProps<{
  platform: 'web' | 'android'
  listenerEnabled: boolean
  engine: string
}>()

const emit = defineEmits<{ open: []; refresh: [] }>()

const needsAccess = computed(() => props.platform === 'android' && !props.listenerEnabled)
</script>

<template>
  <BentoTile v-if="needsAccess" span="wide" tone="review" padding="sm" class="flex items-start gap-3 border-0 shadow-card">
    <BellRing class="mt-0.5 size-4 shrink-0 text-review" />
    <div class="min-w-0 flex-1">
      <p class="text-[12.5px] font-medium text-review">Akses notifikasi belum aktif</p>
      <p class="mt-0.5 text-[11px] leading-4 text-review/80">
        Tanpa akses ini, pembayaran masuk tidak terbaca.
      </p>
      <button
        type="button"
        class="mt-2 text-[12px] font-semibold text-review underline underline-offset-2"
        @click="emit('open')"
      >
        Buka pengaturan notifikasi
      </button>
    </div>
    <button
      type="button"
      class="grid size-8 shrink-0 place-items-center rounded-md text-review hover:bg-review/10"
      aria-label="Cek ulang"
      @click="emit('refresh')"
    >
      <RefreshCw class="size-4" />
    </button>
  </BentoTile>

  <BentoTile v-else span="wide" padding="none" class="divide-y divide-hairline border-0 shadow-card">
    <div class="flex items-center gap-3 px-4 py-3">
      <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
        <BellRing class="size-[18px]" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[12.5px] font-semibold">
          {{ platform === 'android' ? 'Notifikasi aktif' : 'Pratinjau web' }}
        </p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">
          {{ platform === 'android' ? 'Berjalan di latar belakang' : 'Uji notifikasi lewat simulator' }}
        </p>
      </div>
      <NuxtLink
        v-if="platform === 'web'"
        to="/dev"
        class="flex items-center gap-1 rounded-full bg-surface-strong px-2.5 py-1.5 text-[10.5px] font-semibold text-brand"
      >
        <MonitorSmartphone class="size-3" />
        Simulator
      </NuxtLink>
      <StatusDot v-else tone="paid">Aktif</StatusDot>
    </div>

    <div class="flex items-center gap-3 px-4 py-3">
      <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-review-soft text-review">
        <Volume2 class="size-[18px]" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[12.5px] font-semibold">Suara</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">
          {{ engine === 'piper' ? 'Piper · lokal' : 'Suara sistem' }}
        </p>
      </div>
      <NuxtLink to="/setelan/suara" class="text-[11px] font-medium text-brand">Atur</NuxtLink>
    </div>
  </BentoTile>
</template>
