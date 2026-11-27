<script setup lang="ts">
import { BellRing, ChevronRight, Store } from '@lucide/vue'
import type { QrisProfile, SystemStatus } from '~/lib/types'

defineProps<{
  primary: QrisProfile | null
  status: SystemStatus
}>()

const emit = defineEmits<{ access: [] }>()
</script>

<template>
  <section class="overflow-hidden rounded-card bg-surface shadow-float">
    <NuxtLink
      to="/setelan/qris"
      class="flex items-center gap-3 px-4 pt-4 pb-3.5 transition-colors hover:bg-raised/40"
    >
      <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Store class="size-5" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[9.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Merchant
        </span>
        <span class="mt-0.5 block truncate text-[15px] leading-tight font-semibold">
          {{ primary ? primary.label : 'Belum ada QRIS' }}
        </span>
        <span class="mt-0.5 block truncate text-[11px] text-muted-foreground">
          {{
            primary
              ? primary.merchantName + ' · ' + primary.merchantCity
              : 'Tambahkan QRIS merchant'
          }}
        </span>
      </span>
      <ChevronRight class="size-4 shrink-0 text-muted-foreground/60" />
    </NuxtLink>

    <div class="flex items-center justify-between gap-2 border-t border-hairline px-4 py-2.5">
      <span class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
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
        class="text-[11px] font-semibold text-brand"
      >
        Simulator
      </NuxtLink>
      <button
        v-else-if="!status.listenerEnabled"
        type="button"
        class="text-[11px] font-semibold text-brand"
        @click="emit('access')"
      >
        Aktifkan
      </button>
      <span v-else class="text-[11px] font-medium text-paid">Siap</span>
    </div>
  </section>
</template>
