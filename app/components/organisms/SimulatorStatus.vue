<script setup lang="ts">
import { BellRing, RefreshCw } from '@lucide/vue'
import type { SystemStatus } from '~/lib/types'

defineProps<{
  status: SystemStatus
  engine: string
}>()

const emit = defineEmits<{ access: []; refresh: [] }>()
</script>

<template>
  <section class="flex items-center gap-3 rounded-card border border-hairline bg-surface px-3.5 py-3">
    <BellRing class="size-4 shrink-0" :class="status.listenerEnabled ? 'text-paid' : 'text-review'" />
    <div class="min-w-0 flex-1">
      <p class="text-[12.5px] font-medium">
        {{ status.listenerEnabled ? 'Layanan notifikasi terhubung' : 'Layanan notifikasi belum aktif' }}
      </p>
      <p class="mt-0.5 text-[10.5px] text-muted-foreground">
        Platform: {{ status.platform }} · mesin suara: {{ engine }}
      </p>
    </div>
    <Button
      v-if="status.platform === 'android' && !status.listenerEnabled"
      size="sm"
      variant="outline"
      @click="emit('access')"
    >
      Aktifkan
    </Button>
    <Button v-else size="sm" variant="ghost" @click="emit('refresh')">
      <RefreshCw class="size-3.5" />
    </Button>
  </section>
</template>
