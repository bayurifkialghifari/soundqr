<script setup lang="ts">
import { BellRing, MonitorSmartphone, Store } from '@lucide/vue'
import type { QrisProfile, SystemStatus } from '~/lib/types'

defineProps<{
  primary: QrisProfile | null
  status: SystemStatus
}>()

const emit = defineEmits<{ access: [] }>()
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-hairline bg-surface">
    <div class="flex items-center gap-3 px-4 py-3.5">
      <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-ink text-paper">
        <Store class="size-5" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="truncate text-[14px] font-semibold">
          {{ primary ? primary.label : 'Belum ada QRIS utama' }}
        </p>
        <p class="mt-0.5 truncate text-[11.5px] text-muted-foreground">
          {{ primary ? primary.merchantName + ' · ' + primary.merchantCity : 'Tambahkan QRIS merchant' }}
        </p>
      </div>
      <StatusPill :tone="primary ? 'paid' : 'review'" dot>
        {{ primary ? 'Siap' : 'Kosong' }}
      </StatusPill>
    </div>

    <div
      v-if="status.platform === 'android'"
      class="flex items-center gap-2 border-t border-hairline px-4 py-2.5"
      :class="status.listenerEnabled ? 'bg-paid-soft/40' : 'bg-review-soft/60'"
    >
      <BellRing class="size-3.5" :class="status.listenerEnabled ? 'text-paid' : 'text-review'" />
      <p class="flex-1 text-[11.5px]" :class="status.listenerEnabled ? 'text-paid' : 'text-review'">
        {{ status.listenerEnabled ? 'Akses notifikasi aktif' : 'Akses notifikasi belum aktif' }}
      </p>
      <button
        v-if="!status.listenerEnabled"
        type="button"
        class="text-[11.5px] font-semibold text-review underline underline-offset-2"
        @click="emit('access')"
      >
        Aktifkan
      </button>
    </div>

    <div v-else class="flex items-center gap-2 border-t border-hairline bg-raised/40 px-4 py-2.5">
      <MonitorSmartphone class="size-3.5 text-muted-foreground" />
      <p class="flex-1 text-[11.5px] text-muted-foreground">Pratinjau web · notifikasi disimulasikan</p>
      <NuxtLink to="/dev" class="text-[11.5px] font-semibold text-paid">Simulator</NuxtLink>
    </div>
  </section>
</template>
