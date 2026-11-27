<script setup lang="ts">
import { BatteryCharging, BellRing, ShieldCheck, Sparkles } from '@lucide/vue'
import type { SystemStatus } from '~/lib/types'

defineProps<{ status: SystemStatus }>()

const emit = defineEmits<{ access: []; refresh: []; battery: [] }>()
</script>

<template>
  <div>
    <h1 class="mt-5 text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">
      Izinkan akses notifikasi
    </h1>
    <p class="mt-2 text-[13px] leading-6 text-muted-foreground">
      Android membatasi akses notifikasi. Aktifkan SoundQR di daftar “Akses notifikasi”, lalu
      kembali ke sini.
    </p>

    <BentoGrid class="mt-5">
      <BentoTile span="hero" padding="md" class="flex min-h-[208px] flex-col justify-between">
        <div class="flex items-start justify-between gap-3">
          <span
            class="grid size-11 place-items-center rounded-xl"
            :class="status.listenerEnabled ? 'bg-paid-soft text-paid' : 'bg-review-soft text-review'"
          >
            <BellRing class="size-5" />
          </span>
          <StatusPill :tone="status.listenerEnabled ? 'paid' : 'review'" dot>
            {{ status.listenerEnabled ? 'Aktif' : 'Belum aktif' }}
          </StatusPill>
        </div>

        <div>
          <p class="text-[17px] font-semibold">Akses notifikasi</p>
          <p class="mt-1 text-[12px] leading-5 text-muted-foreground">
            {{
              status.listenerEnabled
                ? 'SoundQR sudah bisa membaca notifikasi pembayaran masuk.'
                : 'Tanpa akses ini, SoundQR tidak bisa membaca pembayaran masuk.'
            }}
          </p>
        </div>

        <div class="flex gap-2">
          <Button class="flex-1" size="sm" @click="emit('access')">Buka setelan</Button>
          <Button variant="outline" size="sm" @click="emit('refresh')">Cek ulang</Button>
        </div>
      </BentoTile>

      <BentoTile padding="sm" class="flex min-h-[96px] flex-col justify-between">
        <BatteryCharging class="size-4" :class="status.batteryOptimized ? 'text-paid' : 'text-review'" />
        <div>
          <p class="text-[13px] font-semibold">Optimasi baterai</p>
          <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">
            {{ status.batteryOptimized ? 'Sudah dikecualikan' : 'Sebaiknya dikecualikan' }}
          </p>
        </div>
      </BentoTile>

      <BentoTile padding="sm" class="flex min-h-[96px] flex-col justify-between">
        <ShieldCheck class="size-4 text-paid" />
        <div>
          <p class="text-[13px] font-semibold">Diproses lokal</p>
          <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">Tidak keluar perangkat</p>
        </div>
      </BentoTile>

      <BentoTile
        span="wide"
        tone="dashed"
        as="button"
        padding="sm"
        class="flex items-center gap-2.5 hover:bg-raised/40"
        @click="emit('battery')"
      >
        <Sparkles class="size-4 shrink-0 text-muted-foreground" />
        <span class="flex-1 text-[12px] leading-4 text-muted-foreground">
          Minta pengecualian baterai agar pengumuman tetap jalan saat layar mati.
        </span>
      </BentoTile>
    </BentoGrid>

    <p v-if="status.platform === 'web'" class="mt-3 px-1 text-[11px] leading-4 text-muted-foreground">
      Di pratinjau web, notifikasi diuji lewat simulator. Di Android, akses notifikasi wajib
      diaktifkan manual.
    </p>
  </div>
</template>
