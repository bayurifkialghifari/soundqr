<script setup lang="ts">
import { BellRing, RefreshCw } from '@lucide/vue'

const props = defineProps<{
  platform: 'web' | 'android'
  listenerEnabled: boolean
}>()

const emit = defineEmits<{ open: []; refresh: [] }>()

const needsAccess = computed(() => props.platform === 'android' && !props.listenerEnabled)
</script>

<template>
  <BentoTile
    v-if="needsAccess"
    span="wide"
    tone="review"
    padding="sm"
    class="flex items-start gap-3 border-0 shadow-card"
  >
    <BellRing class="mt-0.5 size-4 shrink-0 text-review" />
    <div class="min-w-0 flex-1">
      <p class="text-[12.5px] font-medium text-review">Akses notifikasi belum aktif</p>
      <p class="mt-0.5 text-[11px] leading-4 text-review/80">
        Tanpa akses ini, pembayaran masuk tidak terbaca.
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
  </BentoTile>
</template>
