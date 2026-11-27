<script setup lang="ts">
import { Plus, Sparkles } from '@lucide/vue'

const {
  templates,
  settings,
  status,
  sources,
  loading,
  addOpen,
  editorOpen,
  appSearch,
  manualPackage,
  manualLabel,
  editing,
  draft,
  enabledCount,
  captureActive,
  captureRemaining,
  searchResults,
  init,
  dispose,
  toggleSource,
  openEditor,
  loadPreset,
  saveEditor,
  addSource,
  addInstalled,
  changeSensitivity,
  changeDedupe,
  toggleReview,
  toggleCapture,
  battery,
  openAccess,
} = useNotificationSources()

onMounted(init)
onBeforeUnmount(dispose)

function setDraftField(key: keyof typeof draft, value: string) {
  draft[key] = value
}
</script>

<template>
  <div>
    <AppHeader
      title="Sumber notifikasi"
      eyebrow="Notifikasi"
      subtitle="Pilih aplikasi yang boleh memicu pengumuman."
      back="/setelan"
      sticky
    >
      <template #actions>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-raised"
          aria-label="Tambah aplikasi"
          @click="addOpen = true"
        >
          <Plus class="size-5" />
        </button>
      </template>
    </AppHeader>

    <div class="space-y-6 px-5 pt-3">
      <SourceAccessPanel :status="status" @access="openAccess" @battery="battery" />

      <SourceList
        :sources="sources"
        :loading="loading"
        :enabled-count="enabledCount"
        @edit="openEditor"
        @toggle="toggleSource"
      />

      <NotificationProcessingSettings
        :settings="settings"
        :capture-active="captureActive"
        :capture-remaining="captureRemaining"
        @sensitivity="changeSensitivity"
        @dedupe="changeDedupe"
        @review="toggleReview"
        @capture="toggleCapture"
      />

      <div class="flex items-start gap-2 px-1 pb-3 text-[11px] leading-4 text-muted-foreground">
        <Sparkles class="mt-px size-3.5 shrink-0" />
        <p>
          Template bawaan bersifat umum. Format notifikasi bisa berubah setelah pembaruan aplikasi;
          gunakan mode rekam bila ada pembayaran yang tidak terbaca.
        </p>
      </div>
    </div>

    <AddSourceSheet
      v-model="addOpen"
      v-model:app-search="appSearch"
      v-model:manual-package="manualPackage"
      v-model:manual-label="manualLabel"
      :search-results="searchResults"
      :platform="status.platform"
      @pick="addInstalled"
      @add="addSource(manualPackage, manualLabel)"
    />

    <SourceEditorSheet
      v-model="editorOpen"
      :editing="editing"
      :templates="templates"
      :draft="draft"
      @preset="loadPreset"
      @field="setDraftField"
      @save="saveEditor"
    />
  </div>
</template>
