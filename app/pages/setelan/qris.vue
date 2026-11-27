<script setup lang="ts">
import { ClipboardPaste, Plus } from '@lucide/vue'

const {
  profiles,
  addOpen,
  detailOpen,
  selected,
  confirmDelete,
  saving,
  uploading,
  scanError,
  draftLabel,
  draftPayload,
  parsed,
  detailParsed,
  init,
  openAdd,
  upload,
  demo,
  save,
  openDetail,
  setPrimary,
  deleteProfile,
  copyPayload,
} = useQrisProfiles()

onMounted(init)
</script>

<template>
  <div>
    <AppHeader
      title="QRIS saya"
      eyebrow="QRIS"
      subtitle="Satu QRIS utama dipakai untuk nominal dinamis."
      back="/setelan"
      sticky
    >
      <template #actions>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-raised"
          aria-label="Tambah QRIS"
          @click="openAdd"
        >
          <Plus class="size-5" />
        </button>
      </template>
    </AppHeader>

    <div class="space-y-5 px-5 pt-3 pb-4">
      <QrisProfileList
        :profiles="profiles"
        @add="openAdd"
        @demo="demo"
        @detail="openDetail"
        @primary="setPrimary"
      />

      <section class="flex items-start gap-2 px-1 text-[11px] leading-4 text-muted-foreground">
        <ClipboardPaste class="mt-px size-3.5 shrink-0" />
        <p>
          Simpan QRIS statis merchant. Nominal dinamis dibuat saat kasir dan tidak mengubah QRIS
          asli.
        </p>
      </section>
    </div>

    <QrisAddSheet
      v-model="addOpen"
      v-model:draft-label="draftLabel"
      v-model:draft-payload="draftPayload"
      :uploading="uploading"
      :saving="saving"
      :scan-error="scanError"
      :parsed="parsed"
      @upload="upload"
      @demo="demo"
      @save="save"
    />

    <QrisDetailSheet
      v-model="detailOpen"
      :selected="selected"
      :detail-parsed="detailParsed"
      :confirm-delete="confirmDelete"
      @primary="setPrimary"
      @copy="copyPayload"
      @delete="deleteProfile"
    />
  </div>
</template>
