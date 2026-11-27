<script setup lang="ts">
import { Database } from '@lucide/vue'

const {
  counts,
  clearOpen,
  resetOpen,
  resetWord,
  busy,
  init,
  exportJson,
  exportCsv,
  confirmClear,
  confirmReset,
  syncSpool,
} = useDataBackup()

onMounted(init)
</script>

<template>
  <div>
    <AppHeader
      title="Data & cadangan"
      eyebrow="Setelan"
      subtitle="Semua data tersimpan lokal di perangkat."
      back="/setelan"
      sticky
    />

    <div class="space-y-6 px-5 pt-3 pb-4">
      <StorageSummary :counts="counts" />

      <DataExportGroup @json="exportJson" @csv="exportCsv" @spool="syncSpool" />

      <DataCleanupGroup @clear="clearOpen = true" @reset="resetOpen = true" />

      <div class="flex items-start gap-2 px-1 pb-3 text-[11px] leading-4 text-muted-foreground">
        <Database class="mt-px size-3.5 shrink-0" />
        <p>
          Ekspor berisi teks notifikasi mentah. Simpan berkas cadangan di tempat aman. SoundQR tidak
          mengunggah apa pun ke internet.
        </p>
      </div>
    </div>

    <ClearHistorySheet v-model="clearOpen" :busy="busy" @confirm="confirmClear" />

    <ResetDataSheet
      v-model="resetOpen"
      v-model:reset-word="resetWord"
      :busy="busy"
      @confirm="confirmReset"
    />
  </div>
</template>
