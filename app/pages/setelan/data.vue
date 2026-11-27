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
    <SubpageHero
      eyebrow="Setelan"
      title="Data & cadangan"
      subtitle="Semua data tersimpan lokal di perangkat."
      back="/setelan"
    />

    <div
      class="relative -mt-10 space-y-5 px-5 pb-8 md:mt-0 md:grid md:grid-cols-2 md:items-start md:gap-5 md:space-y-0 md:px-8"
    >
      <div class="md:col-span-2">
        <StorageSummary :counts="counts" />
      </div>

      <DataExportGroup @json="exportJson" @csv="exportCsv" @spool="syncSpool" />

      <DataCleanupGroup @clear="clearOpen = true" @reset="resetOpen = true" />

      <div
        class="flex items-start gap-2.5 rounded-card bg-surface px-4 py-3 shadow-card md:col-span-2"
      >
        <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-blue-soft text-blue">
          <Database class="size-3.5" />
        </span>
        <p class="text-[11px] leading-4 text-muted-foreground">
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
