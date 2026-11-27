<script setup lang="ts">
import { BellRing, MonitorSmartphone, RefreshCw, Volume2 } from '@lucide/vue'

const props = defineProps<{
  platform: 'web' | 'android'
  listenerEnabled: boolean
  engine: string
}>()

const emit = defineEmits<{ open: []; refresh: [] }>()

const needsAccess = computed(() => props.platform === 'android' && !props.listenerEnabled)
</script>

<template>
  <BentoTile v-if="needsAccess" span="wide" tone="review" padding="sm" class="flex items-start gap-3">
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

  <template v-else>
    <BentoTile padding="sm" class="flex min-h-[96px] flex-col justify-between">
      <div class="flex items-center justify-between">
        <BellRing class="size-4" :class="platform === 'android' ? 'text-paid' : 'text-muted-foreground'" />
        <StatusDot :tone="platform === 'android' ? 'paid' : 'neutral'">
          {{ platform === 'android' ? 'Aktif' : 'Web' }}
        </StatusDot>
      </div>
      <div>
        <p class="text-[13px] font-semibold">
          {{ platform === 'android' ? 'Notifikasi aktif' : 'Pratinjau web' }}
        </p>
        <NuxtLink
          v-if="platform === 'web'"
          to="/dev"
          class="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-paid"
        >
          <MonitorSmartphone class="size-3" />
          Buka simulator
        </NuxtLink>
        <p v-else class="mt-0.5 text-[11px] leading-4 text-muted-foreground">Berjalan di latar</p>
      </div>
    </BentoTile>

    <BentoTile padding="sm" class="flex min-h-[96px] flex-col justify-between">
      <Volume2 class="size-4 text-muted-foreground" />
      <div>
        <p class="text-[13px] font-semibold">Suara</p>
        <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">
          {{ engine === 'piper' ? 'Piper · lokal' : 'Suara sistem' }}
        </p>
      </div>
    </BentoTile>
  </template>
</template>
