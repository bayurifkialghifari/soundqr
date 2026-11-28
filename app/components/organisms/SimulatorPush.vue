<script setup lang="ts">
import { BellRing, Send } from '@lucide/vue'
import type { SystemStatus } from '~/lib/types'

defineProps<{
  status: SystemStatus
  posting: boolean
}>()

const emit = defineEmits<{ send: []; access: [] }>()
</script>

<template>
  <SettingsGroup label="Uji push">
    <div class="flex items-center gap-3 px-4 py-3.5">
      <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-cta/10 text-cta">
        <BellRing class="size-[18px]" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[13px] font-medium leading-tight">Kirim notifikasi uji</p>
        <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">
          {{
            status.listenerEnabled
              ? 'Muncul di laci notifikasi dan dibaca listener.'
              : 'Aktifkan akses notifikasi dulu.'
          }}
        </p>
      </div>
      <Button
        v-if="status.platform === 'android' && !status.listenerEnabled"
        size="sm"
        @click="emit('access')"
      >
        Aktifkan
      </Button>
      <Button
        v-else-if="status.platform === 'android'"
        size="sm"
        :disabled="posting"
        @click="emit('send')"
      >
        <Send class="size-4" />
        {{ posting ? 'Mengirim…' : 'Kirim' }}
      </Button>
    </div>

    <p
      v-if="status.platform === 'android' && !status.notificationsEnabled"
      class="border-t border-hairline px-4 py-2.5 text-[10.5px] leading-4 text-review"
    >
      Izin notifikasi Android belum diberikan. Tekan Kirim untuk memunculkan dialog izin.
    </p>
  </SettingsGroup>
</template>
