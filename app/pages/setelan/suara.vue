<script setup lang="ts">
const {
  presets,
  engines,
  draft,
  speaking,
  init,
  dispose,
  choosePreset,
  test,
  testCustom,
  stop,
} = useVoiceSettings()

onMounted(init)
onBeforeUnmount(dispose)
</script>

<template>
  <div>
    <AppHeader
      title="Suara & pengumuman"
      eyebrow="Notifikasi"
      subtitle="Atur kalimat dan karakter suara."
      back="/setelan"
      sticky
    />

    <div class="space-y-6 px-5 pt-3 pb-4">
      <VoiceEnginePicker v-model:engine="draft.engine" :engines="engines" />

      <VoiceTemplatePicker
        v-model:template="draft.template"
        v-model:with-rupiah="draft.withRupiah"
        v-model:repeat="draft.repeat"
        :presets="presets"
        @preset="choosePreset"
      />

      <VoiceTuning
        v-model:speed="draft.speed"
        v-model:pitch="draft.pitch"
        v-model:volume="draft.volume"
      />

      <VoicePreview
        :speaking="speaking"
        @test="test"
        @custom="testCustom"
        @stop="stop"
      />

      <p class="px-1 pb-3 text-[10.5px] leading-4 text-muted-foreground">
        Perubahan tersimpan otomatis. Di Android, pastikan paket suara Indonesia tersedia di Setelan
        → Bahasa & masukan → Output teks-ke-suara.
      </p>
    </div>
  </div>
</template>
