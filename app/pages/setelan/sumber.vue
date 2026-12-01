<script setup lang="ts">
import { Plus, Sparkles } from '@lucide/vue'

const {
  templates,
  settings,
  status,
  sources,
  loading,
  repairing,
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
  repairListener,
} = useNotificationSources()

onMounted(init)
onBeforeUnmount(dispose)

function setDraftField(key: keyof typeof draft, value: string) {
  draft[key] = value
}
</script>

<template>
  <div>
    <SubpageHero
      eyebrow="Notifikasi"
      title="Sumber notifikasi"
      subtitle="Pilih aplikasi yang boleh memicu pengumuman."
      back="/setelan"
    >
      <template #actions>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
          aria-label="Tambah aplikasi"
          @click="addOpen = true"
        >
          <Plus class="size-[18px]" />
        </button>
      </template>
    </SubpageHero>

    <div class="relative -mt-10 px-5 pb-8 md:mt-0 md:px-8">
      <div class="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-5 md:space-y-0">
        <div class="space-y-4">
          <SourceAccessPanel
            :status="status"
            :repairing="repairing"
            @access="openAccess"
            @battery="battery"
            @repair="repairListener"
          />

          <SourceList
            :sources="sources"
            :loading="loading"
            :enabled-count="enabledCount"
            @edit="openEditor"
            @toggle="toggleSource"
          />
        </div>

        <NotificationProcessingSettings
          :settings="settings"
          :capture-active="captureActive"
          :capture-remaining="captureRemaining"
          @sensitivity="changeSensitivity"
          @dedupe="changeDedupe"
          @review="toggleReview"
          @capture="toggleCapture"
        />
      </div>

      <p class="mt-4 flex items-start gap-2 px-1 text-[11px] leading-4 text-muted-foreground">
        <Sparkles class="mt-px size-3.5 shrink-0" />
        <span>
          Template bawaan bersifat umum. Format notifikasi bisa berubah setelah pembaruan aplikasi;
          gunakan mode rekam bila ada pembayaran yang tidak terbaca.
        </span>
      </p>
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
