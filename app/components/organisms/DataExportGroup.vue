<script setup lang="ts">
import { Database, Download, FileText, RefreshCw } from '@lucide/vue'
import { isAndroid } from '~/lib/native'

const emit = defineEmits<{ json: []; csv: []; spool: [] }>()
</script>

<template>
  <SettingsGroup label="Ekspor">
    <SettingRow
      :clickable="true"
      label="Cadangan JSON"
      description="Semua tabel, siap diarsipkan"
      tone="blue"
      @click="emit('json')"
    >
      <template #icon><Database class="size-4" /></template>
      <template #value><Download class="size-4 text-muted-foreground" /></template>
    </SettingRow>
    <SettingRow
      :clickable="true"
      label="Transaksi CSV"
      description="Untuk pembukuan di spreadsheet"
      tone="paid"
      @click="emit('csv')"
    >
      <template #icon><FileText class="size-4" /></template>
      <template #value><Download class="size-4 text-muted-foreground" /></template>
    </SettingRow>
    <SettingRow
      v-if="isAndroid()"
      :clickable="true"
      label="Sinkronkan spool"
      description="Tarik event dari layanan notifikasi"
      tone="cta"
      @click="emit('spool')"
    >
      <template #icon><RefreshCw class="size-4" /></template>
    </SettingRow>
  </SettingsGroup>
</template>
