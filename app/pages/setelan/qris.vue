<script setup lang="ts">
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
  draftName,
  draftCity,
  parsed,
  detailParsed,
  editing,
  savingDetail,
  detailLabel,
  detailName,
  detailCity,
  init,
  openAdd,
  upload,
  demo,
  save,
  openDetail,
  startEdit,
  cancelEdit,
  saveDetails,
  setPrimary,
  deleteProfile,
  copyPayload,
} = useQrisProfiles()

onMounted(init)

function goBack() {
  void navigateTo('/setelan')
}
</script>

<template>
  <div>
    <QrisHero @add="openAdd" @back="goBack" />

    <div class="relative -mt-10 space-y-4 px-5 pb-4">
      <QrisProfileList
        :profiles="profiles"
        @add="openAdd"
        @demo="demo"
        @detail="openDetail"
        @primary="setPrimary"
      />
    </div>

    <QrisAddSheet
      v-model="addOpen"
      v-model:draft-label="draftLabel"
      v-model:draft-payload="draftPayload"
      v-model:draft-name="draftName"
      v-model:draft-city="draftCity"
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
      v-model:label="detailLabel"
      v-model:merchant-name="detailName"
      v-model:merchant-city="detailCity"
      :selected="selected"
      :detail-parsed="detailParsed"
      :confirm-delete="confirmDelete"
      :editing="editing"
      :saving="savingDetail"
      @primary="setPrimary"
      @copy="copyPayload"
      @delete="deleteProfile"
      @edit="startEdit"
      @cancel-edit="cancelEdit"
      @save="saveDetails"
    />
  </div>
</template>
