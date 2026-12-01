<script setup lang="ts">
import { BatteryCharging, BellRing, RefreshCw, Smartphone } from '@lucide/vue'
import { batteryState } from '~/lib/battery'
import type { SystemStatus } from '~/lib/types'

const props = defineProps<{ status: SystemStatus; repairing?: boolean }>()

const emit = defineEmits<{ access: []; battery: []; repair: [] }>()

const battery = computed(() => batteryState(props.status))

const access = computed<{ tone: 'paid' | 'review'; label: string; hint: string; attention: boolean }>(
  () => {
    if (!props.status.listenerEnabled) {
      return {
        tone: 'review',
        label: 'Buka',
        hint: 'Wajib aktif agar notifikasi terbaca',
        attention: true,
      }
    }
    if (!props.status.serviceConnected) {
      return {
        tone: 'review',
        label: 'Pulihkan',
        hint: 'Izin aktif, layanan sedang dipulihkan',
        attention: true,
      }
    }
    return { tone: 'paid', label: 'Aktif', hint: 'Sudah aktif dan terhubung', attention: false }
  }
)
</script>

<template>
  <div v-if="status.platform === 'android'" class="grid grid-cols-1 gap-2.5">
    <button
      type="button"
      class="flex items-center gap-3 rounded-card px-4 py-3 text-left shadow-card"
      :class="access.attention ? 'bg-review-soft' : 'bg-surface'"
      @click="emit('access')"
    >
      <span
        class="grid size-9 shrink-0 place-items-center rounded-xl"
        :class="access.attention ? 'bg-review-soft text-review' : 'bg-paid-soft text-paid'"
      >
        <BellRing class="size-4" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[12.5px] font-medium">Akses notifikasi Android</span>
        <span class="mt-0.5 block text-[11px] text-muted-foreground">{{ access.hint }}</span>
      </span>
      <StatusPill :tone="access.tone" dot>{{ access.label }}</StatusPill>
    </button>

    <button
      v-if="status.listenerEnabled"
      type="button"
      class="flex items-center gap-3 rounded-card bg-surface px-4 py-3 text-left shadow-card transition-opacity disabled:opacity-60"
      :disabled="repairing"
      @click="emit('repair')"
    >
      <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-soft text-blue">
        <RefreshCw class="size-4" :class="repairing ? 'animate-spin' : ''" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[12.5px] font-medium">Pulihkan sekarang</span>
        <span class="mt-0.5 block text-[11px] text-muted-foreground">
          {{ repairing ? 'Menghubungkan ulang…' : 'Minta Android menghubungkan ulang pembacaan' }}
        </span>
      </span>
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
