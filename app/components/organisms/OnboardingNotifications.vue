<script setup lang="ts">
import { BatteryCharging, BellRing, ChevronRight, ShieldCheck } from '@lucide/vue'
import { batteryState } from '~/lib/battery'
import type { SystemStatus } from '~/lib/types'

const props = defineProps<{ status: SystemStatus }>()

const emit = defineEmits<{ battery: []; access: [] }>()

const battery = computed(() => batteryState(props.status))
</script>

<template>
  <div class="flex flex-col">
    <h1 class="text-[27px] leading-[1.1] font-bold tracking-[-0.03em]">
      Izinkan notifikasi.
    </h1>
    <p class="mt-2 text-[12.5px] leading-[1.55] text-muted-foreground">
      Android perlu izin agar SoundQR bisa membaca pembayaran yang masuk.
    </p>

    <button
      type="button"
      class="mt-5 flex w-full items-center gap-3 rounded-2xl border border-hairline p-3.5 text-left transition-colors hover:bg-surface/40"
      aria-label="Buka setelan akses notifikasi"
      @click="emit('access')"
    >
      <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
        <BellRing class="size-[19px]" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[13px] leading-tight font-semibold">Akses notifikasi</span>
        <span class="mt-0.5 block text-[11px] text-muted-foreground">
          {{ status.listenerEnabled ? 'SoundQR sudah bisa membaca pembayaran.' : 'Belum diizinkan.' }}
        </span>
      </span>
      <StatusPill :tone="status.listenerEnabled ? 'paid' : 'review'" dot>
        {{ status.listenerEnabled ? 'Aktif' : 'Belum' }}
      </StatusPill>
      <ChevronRight class="size-4 shrink-0 text-muted-foreground" />
    </button>

    <ol class="mt-2.5 space-y-1.5 rounded-2xl bg-surface/55 p-3 text-[11px] leading-4 text-muted-foreground">
      <li>1. Buka Setelan Android → Notifikasi → Akses notifikasi.</li>
      <li>2. Pilih SoundQR, lalu aktifkan izinnya.</li>
      <li>3. Kembali ke sini dan tekan “Cek status”.</li>
    </ol>

    <button
      type="button"
      class="mt-2.5 flex w-full items-center gap-3 rounded-2xl border border-hairline p-3.5 text-left"
      @click="emit('battery')"
    >
      <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-review-soft text-review">
        <BatteryCharging class="size-[19px]" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[13px] leading-tight font-semibold">Optimasi baterai</span>
        <span class="mt-0.5 block text-[11px] text-muted-foreground">{{ battery.hint }}</span>
      </span>
      <StatusDot :tone="battery.tone">{{ battery.label }}</StatusDot>
    </button>

    <div class="mt-2.5 flex items-center gap-3 rounded-2xl border border-hairline p-3.5">
      <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-paid-soft text-paid">
        <ShieldCheck class="size-[19px]" />
      </span>
      <div class="min-w-0">
        <p class="text-[13px] leading-tight font-semibold">Diproses lokal</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">
          Tidak ada data yang keluar dari HP
        </p>
      </div>
    </div>

    <p class="mt-3 text-[11px] leading-[1.45] text-muted-foreground">
      Bisa diaktifkan nanti di Setelan → Notifikasi.
    </p>
  </div>
</template>
