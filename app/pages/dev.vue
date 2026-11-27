<script setup lang="ts">
import { Bug, CircleCheck, TriangleExclamationPoint } from '@lucide/vue'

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
    <AppHeader
      title="Simulator"
      eyebrow="Alat bantu"
      subtitle="Uji pembacaan notifikasi tanpa menunggu pembayaran asli."
      back="/setelan"
      sticky
    >
      <template #actions>
        <span class="grid size-9 place-items-center rounded-md text-muted-foreground">
          <Bug class="size-[18px]" />
        </span>
      </template>
    </AppHeader>

    <div class="space-y-5 px-5 pt-3 pb-6">
      <SimulatorStatus
        :status="status"
        :engine="settings.tts.engine"
        @access="openAccess"
        @refresh="refreshStatus"
      />

      <FixturePicker :fixtures="fixtures" :loading-fixture="loadingFixture" @pick="pickFixture" />

      <SimulatorInput
        v-model:package-name="packageName"
        v-model:template-id="templateId"
        v-model:title="title"
        v-model:text="text"
        v-model:big-text="bigText"
        :templates="templates"
      />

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

      <div class="flex items-start gap-2 px-1 text-[11px] leading-4 text-muted-foreground">
        <CircleCheck class="mt-px size-3.5 shrink-0 text-paid" />
        <p>
          Ingest memakai dedupe yang sama dengan produksi. Menekan tombol dua kali dalam jendela
          {{ settings.dedupeWindowSec }} detik akan dianggap duplikat.
        </p>
      </div>

      <div class="flex items-start gap-2 px-1 pb-3 text-[11px] leading-4 text-muted-foreground">
        <TriangleExclamationPoint class="mt-px size-3.5 shrink-0 text-review" />
        <p>
          Simulator menulis ke riwayat nyata. Gunakan “Hapus riwayat” di Data & cadangan untuk
          membersihkannya.
        </p>
      </div>
    </div>
  </div>
</template>
