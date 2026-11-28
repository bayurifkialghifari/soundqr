<script setup lang="ts">
import { BatteryCharging, BellRing, Smartphone } from '@lucide/vue'
import { batteryState } from '~/lib/battery'
import type { SystemStatus } from '~/lib/types'

const props = defineProps<{ status: SystemStatus }>()

const emit = defineEmits<{ access: []; battery: [] }>()

const battery = computed(() => batteryState(props.status))
</script>

<template>
  <div v-if="status.platform === 'android'" class="grid grid-cols-1 gap-2.5">
    <button
      type="button"
      class="flex items-center gap-3 rounded-card px-4 py-3 text-left shadow-card"
      :class="status.listenerEnabled ? 'bg-surface' : 'bg-review-soft'"
      @click="emit('access')"
    >
      <span
        class="grid size-9 shrink-0 place-items-center rounded-xl"
        :class="status.listenerEnabled ? 'bg-paid-soft text-paid' : 'bg-review-soft text-review'"
      >
        <BellRing class="size-4" />
      </span>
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
      class="flex items-center gap-3 rounded-card px-4 py-3 text-left shadow-card"
      :class="battery.needsAction ? 'bg-review-soft' : 'bg-surface'"
      @click="emit('battery')"
    >
      <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-soft text-blue">
        <BatteryCharging class="size-4" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[12.5px] font-medium">Optimasi baterai</span>
        <span class="mt-0.5 block text-[11px] text-muted-foreground">{{ battery.hint }}</span>
      </span>
      <StatusPill :tone="battery.tone" dot>{{ battery.label }}</StatusPill>
    </button>
  </div>

  <div v-else class="flex items-center gap-3 rounded-card bg-surface px-4 py-3 shadow-card">
    <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-soft text-blue">
      <Smartphone class="size-4" />
    </span>
    <p class="text-[11.5px] leading-4 text-muted-foreground">
      Daftar aplikasi terpasang hanya tersedia di Android. Tambahkan paket manual di bawah.
    </p>
  </div>
</template>
