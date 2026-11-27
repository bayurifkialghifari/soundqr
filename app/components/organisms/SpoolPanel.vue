<script setup lang="ts">
import { Database, RefreshCw } from '@lucide/vue'

defineProps<{
  content: string
  loading: boolean
}>()

const emit = defineEmits<{ refresh: []; sync: [] }>()
</script>

<template>
  <SettingsGroup label="Spool native">
    <div class="p-3.5">
      <div class="flex items-center gap-2">
        <Database class="size-4 text-muted-foreground" />
        <p class="flex-1 text-[12px] font-medium">Event dari layanan latar belakang</p>
        <Button size="sm" variant="outline" :disabled="loading" @click="emit('refresh')">
          <RefreshCw class="size-3.5" :class="loading ? 'animate-spin' : ''" />
        </Button>
        <Button size="sm" variant="outline" @click="emit('sync')">Tarik</Button>
      </div>
      <pre class="mt-2 max-h-40 overflow-auto rounded-lg bg-raised/60 p-2.5 font-mono text-[10px] leading-4 text-muted-foreground">{{ content || 'Spool kosong.' }}</pre>
    </div>
  </SettingsGroup>
</template>
