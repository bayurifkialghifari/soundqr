<script setup lang="ts">
import { BellRing, RefreshCw } from '@lucide/vue'
import { voiceLabel } from '~/lib/tts/voice'
import type { SystemStatus } from '~/lib/types'

defineProps<{
  status: SystemStatus
  voice: string | null
}>()

const emit = defineEmits<{ access: []; refresh: [] }>()
</script>

<template>
  <section class="flex items-center gap-3 rounded-card bg-surface px-4 py-3.5 shadow-float">
    <span
      class="grid size-10 shrink-0 place-items-center rounded-xl"
      :class="status.listenerEnabled ? 'bg-paid-soft text-paid' : 'bg-review-soft text-review'"
    >
      <BellRing class="size-[18px]" />
    </span>
    <div class="min-w-0 flex-1">
      <p class="text-[13px] font-semibold">
        {{ status.listenerEnabled ? 'Layanan notifikasi terhubung' : 'Layanan notifikasi belum aktif' }}
      </p>
      <p class="mt-0.5 text-[11px] text-muted-foreground">
        Platform {{ status.platform }} · suara {{ voiceLabel(voice).toLowerCase() }}
      </p>
    </div>
    <Button
      v-if="status.platform === 'android' && !status.listenerEnabled"
      size="sm"
      @click="emit('access')"
    >
      Aktifkan
    </Button>
    <button
      v-else
      type="button"
      class="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-raised hover:text-foreground"
      aria-label="Cek ulang status"
      @click="emit('refresh')"
    >
      <RefreshCw class="size-4" />
    </button>
  </section>
</template>
