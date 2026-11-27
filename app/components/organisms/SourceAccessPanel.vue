<script setup lang="ts">
import { BatteryCharging, BellRing, Smartphone } from '@lucide/vue'
import type { SystemStatus } from '~/lib/types'

defineProps<{ status: SystemStatus }>()

const emit = defineEmits<{ access: []; battery: [] }>()
</script>

<template>
  <div v-if="status.platform === 'android'" class="grid grid-cols-1 gap-2">
    <button
      type="button"
      class="flex items-center gap-3 rounded-card border px-3.5 py-3 text-left"
      :class="status.listenerEnabled ? 'border-hairline bg-surface' : 'border-review/30 bg-review-soft'"
      @click="emit('access')"
    >
      <BellRing class="size-4 shrink-0" :class="status.listenerEnabled ? 'text-paid' : 'text-review'" />
      <span class="min-w-0 flex-1">
        <span class="block text-[12.5px] font-medium">Akses notifikasi Android</span>
        <span class="mt-0.5 block text-[11px] text-muted-foreground">
          {{ status.listenerEnabled ? 'Sudah aktif dan terhubung' : 'Wajib aktif agar notifikasi terbaca' }}
        </span>
      </span>
      <StatusPill :tone="status.listenerEnabled ? 'paid' : 'review'" dot>
        {{ status.listenerEnabled ? 'Aktif' : 'Buka' }}
      </StatusPill>
    </button>

    <button
      type="button"
      class="flex items-center gap-3 rounded-card border border-hairline bg-surface px-3.5 py-3 text-left"
      @click="emit('battery')"
    >
      <BatteryCharging class="size-4 shrink-0 text-muted-foreground" />
      <span class="min-w-0 flex-1">
        <span class="block text-[12.5px] font-medium">Optimasi baterai</span>
        <span class="mt-0.5 block text-[11px] text-muted-foreground">
          {{ status.batteryOptimized ? 'Sudah dikecualikan' : 'Kecualikan agar tetap berjalan' }}
        </span>
      </span>
      <StatusPill :tone="status.batteryOptimized ? 'paid' : 'neutral'" dot>
        {{ status.batteryOptimized ? 'Siap' : 'Atur' }}
      </StatusPill>
    </button>
  </div>

  <div v-else class="flex items-center gap-2.5 rounded-card border border-hairline bg-raised/50 px-3.5 py-2.5">
    <Smartphone class="size-4 text-muted-foreground" />
    <p class="text-[11.5px] leading-4 text-muted-foreground">
      Daftar aplikasi terpasang hanya tersedia di Android. Tambahkan paket manual di bawah.
    </p>
  </div>
</template>
