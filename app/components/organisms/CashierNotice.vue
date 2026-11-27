<script setup lang="ts">
import { BellRing, MonitorSmartphone, RefreshCw } from '@lucide/vue'

const props = defineProps<{
  platform: 'web' | 'android'
  listenerEnabled: boolean
}>()

const emit = defineEmits<{ open: []; refresh: [] }>()

const needsAccess = computed(() => props.platform === 'android' && !props.listenerEnabled)
</script>

<template>
  <div
    v-if="needsAccess"
    class="flex items-start gap-3 rounded-xl border border-review/30 bg-review-soft px-3.5 py-3"
  >
    <BellRing class="mt-0.5 size-4 shrink-0 text-review" />
    <div class="min-w-0 flex-1">
      <p class="text-[12.5px] font-medium text-review">Akses notifikasi belum aktif</p>
      <p class="mt-0.5 text-[11.5px] leading-4 text-review/80">
        Tanpa akses ini, SoundQR tidak bisa membaca pembayaran masuk.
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
  </div>

  <div
    v-else-if="platform === 'web'"
    class="flex items-center gap-2.5 rounded-xl border border-hairline bg-raised/50 px-3.5 py-2.5"
  >
    <MonitorSmartphone class="size-4 shrink-0 text-muted-foreground" />
    <p class="flex-1 text-[11.5px] leading-4 text-muted-foreground">
      Mode pratinjau web. Uji notifikasi lewat simulator.
    </p>
    <NuxtLink to="/dev" class="text-[11.5px] font-semibold text-paid">Buka</NuxtLink>
  </div>
</template>
