<script setup lang="ts">
import { BellRing, Store } from '@lucide/vue'
import type { QrisProfile, SystemStatus } from '~/lib/types'

defineProps<{
  primary: QrisProfile | null
  status: SystemStatus
}>()

const emit = defineEmits<{ access: [] }>()
</script>

<template>
  <BentoTile span="wide" tone="dark" padding="md" class="flex min-h-[132px] flex-col justify-between">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <TileLabel invert>Merchant</TileLabel>
        <p class="mt-1 truncate text-[17px] leading-tight font-semibold">
          {{ primary ? primary.label : 'Belum ada QRIS' }}
        </p>
        <p class="mt-0.5 truncate text-[11px] text-hero-foreground/60">
          {{ primary ? primary.merchantName + ' · ' + primary.merchantCity : 'Tambahkan QRIS merchant' }}
        </p>
      </div>
      <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-hero-foreground/10">
        <Store class="size-4" />
      </span>
    </div>

    <div class="flex items-center justify-between gap-2 border-t border-hero-foreground/10 pt-2.5">
      <span class="flex items-center gap-1.5 text-[11px] text-hero-foreground/70">
        <BellRing class="size-3.5" />
        {{
          status.platform === 'android'
            ? status.listenerEnabled
              ? 'Notifikasi aktif'
              : 'Notifikasi belum aktif'
            : 'Pratinjau web'
        }}
      </span>
      <NuxtLink
        v-if="status.platform === 'web'"
        to="/dev"
        class="text-[11px] font-semibold text-hero-foreground underline underline-offset-2"
      >
        Simulator
      </NuxtLink>
      <button
        v-else-if="!status.listenerEnabled"
        type="button"
        class="text-[11px] font-semibold text-hero-foreground underline underline-offset-2"
        @click="emit('access')"
      >
        Aktifkan
      </button>
      <span v-else class="text-[11px] text-hero-foreground/60">Siap</span>
    </div>
  </BentoTile>
</template>
