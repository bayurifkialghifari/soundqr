<script setup lang="ts">
import { BellRing, ShieldCheck, Sparkles } from '@lucide/vue'
import type { SystemStatus } from '~/lib/types'

defineProps<{ status: SystemStatus }>()

const emit = defineEmits<{ access: []; refresh: []; battery: [] }>()
</script>

<template>
  <div>
    <h1 class="mt-4 text-[25px] leading-tight font-semibold tracking-tight">Izinkan akses notifikasi</h1>
    <p class="mt-2 text-[13px] leading-6 text-muted-foreground">
      Android membatasi akses notifikasi. Aktifkan SoundQR di daftar “Akses notifikasi”, lalu
      kembali ke sini.
    </p>

    <div class="mt-5 rounded-xl border border-hairline bg-surface p-4">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <BellRing class="size-4" :class="status.listenerEnabled ? 'text-paid' : 'text-review'" />
          <span class="text-[13px] font-medium">Akses notifikasi</span>
        </div>
        <StatusPill :tone="status.listenerEnabled ? 'paid' : 'review'" dot>
          {{ status.listenerEnabled ? 'Aktif' : 'Belum aktif' }}
        </StatusPill>
      </div>

      <div class="mt-3 flex items-center justify-between gap-3 border-t border-hairline pt-3">
        <div class="flex items-center gap-2">
          <ShieldCheck
            class="size-4"
            :class="status.batteryOptimized ? 'text-muted-foreground' : 'text-review'"
          />
          <span class="text-[13px] font-medium">Bebas optimasi baterai</span>
        </div>
        <StatusPill :tone="status.batteryOptimized ? 'paid' : 'neutral'" dot>
          {{ status.batteryOptimized ? 'Siap' : 'Disarankan' }}
        </StatusPill>
      </div>

      <div class="mt-3 flex gap-2">
        <Button class="flex-1" size="sm" @click="emit('access')">Buka setelan</Button>
        <Button variant="outline" size="sm" @click="emit('refresh')">Cek ulang</Button>
      </div>

      <p v-if="status.platform === 'web'" class="mt-3 text-[11.5px] leading-4 text-muted-foreground">
        Di pratinjau web, notifikasi diuji lewat simulator. Di Android, akses notifikasi wajib
        diaktifkan manual.
      </p>
    </div>

    <button
      type="button"
      class="mt-4 flex w-full items-center gap-2 rounded-lg border border-hairline bg-surface px-3.5 py-3 text-left text-[12.5px] text-muted-foreground hover:bg-raised/60"
      @click="emit('battery')"
    >
      <Sparkles class="size-4 shrink-0" />
      Minta pengecualian baterai agar pengumuman tetap jalan saat layar mati.
    </button>
  </div>
</template>
