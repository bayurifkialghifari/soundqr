<script setup lang="ts">
const {
  fixtures,
  templates,
  settings,
  status,
  loadingFixture,
  packageName,
  templateId,
  title,
  text,
  bigText,
  ingesting,
  spoolContent,
  spoolLoading,
  parsed,
  decision,
  threshold,
  init,
  pickFixture,
  ingest,
  playVoice,
  refreshSpool,
  syncSpool,
  openAccess,
  refreshStatus,
} = useSimulator()

onMounted(init)
</script>

<template>
  <div>
    <SubpageHero
      eyebrow="Alat bantu"
      title="Simulator"
      subtitle="Uji pembacaan notifikasi tanpa menunggu pembayaran asli."
      back="/setelan"
    />

    <div class="relative -mt-10 px-5 pb-8 md:mt-0 md:px-8">
      <div class="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-5 md:space-y-0">
        <div class="space-y-4">
          <SimulatorStatus
            :status="status"
            :engine="settings.tts.engine"
            @access="openAccess"
            @refresh="refreshStatus"
          />

          <FixturePicker
            :fixtures="fixtures"
            :loading-fixture="loadingFixture"
            @pick="pickFixture"
          />

          <SimulatorInput
            v-model:package-name="packageName"
            v-model:template-id="templateId"
            v-model:title="title"
            v-model:text="text"
            v-model:big-text="bigText"
            :templates="templates"
          />
        </div>

        <div class="space-y-4">
          <ParseResultCard
            :parsed="parsed"
            :decision="decision"
            :threshold="threshold"
            :sensitivity="settings.sensitivity"
            :ingesting="ingesting"
            @ingest="ingest"
            @play="playVoice"
          />

          <SpoolPanel
            v-if="status.platform === 'android'"
            :content="spoolContent"
            :loading="spoolLoading"
            @refresh="refreshSpool"
            @sync="syncSpool"
          />
        </div>
      </div>
    </div>
  </div>
</template>
