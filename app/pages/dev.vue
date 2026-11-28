<script setup lang="ts">
const {
  fixtures,
  settings,
  status,
  loadingFixture,
  selectedId,
  ingesting,
  posting,
  spoolContent,
  spoolLoading,
  parsed,
  decision,
  threshold,
  init,
  pickFixture,
  ingest,
  postTest,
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
      subtitle="Uji pembacaan notifikasi tanpa pembayaran asli."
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
            :selected-id="selectedId"
            @pick="pickFixture"
          />

          <SimulatorPush
            :status="status"
            :posting="posting"
            @send="postTest"
            @access="openAccess"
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
