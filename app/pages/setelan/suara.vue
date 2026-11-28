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
  chooseChime,
  removeChime,
  previewChime,
  stop,
} = useVoiceSettings()

onMounted(init)
onBeforeUnmount(dispose)
</script>

<template>
  <div>
    <SubpageHero
      eyebrow="Suara"
      title="Suara & pengumuman"
      subtitle="Atur kalimat dan karakter suara."
      back="/setelan"
    />

    <div class="relative -mt-10 px-5 pb-8 md:mt-0 md:px-8">
      <div class="space-y-5 md:grid md:grid-cols-2 md:items-start md:gap-5 md:space-y-0">
        <div class="space-y-5">
          <VoiceEnginePicker v-model:engine="draft.engine" :engines="engines" />

          <VoiceTemplatePicker
            v-model:template="draft.template"
            v-model:with-rupiah="draft.withRupiah"
            v-model:repeat="draft.repeat"
            :presets="presets"
            @preset="choosePreset"
          />
        </div>

        <div class="space-y-5">
          <VoiceChime
            v-model:enabled="draft.chime.enabled"
            v-model:volume="draft.chime.volume"
            :name="draft.chime.name"
            :custom="Boolean(draft.chime.path)"
            @pick="chooseChime"
            @remove="removeChime"
            @preview="previewChime"
          />

          <VoiceTuning
            v-model:speed="draft.speed"
            v-model:pitch="draft.pitch"
            v-model:volume="draft.volume"
          />

          <VoicePreview :speaking="speaking" @test="test" @custom="testCustom" @stop="stop" />
        </div>
      </div>

      <p class="mt-5 px-1 text-[10.5px] leading-4 text-muted-foreground">
        Perubahan tersimpan otomatis. Di Android, pastikan paket suara Indonesia tersedia di Setelan
        → Bahasa & masukan → Output teks-ke-suara.
      </p>
    </div>
  </div>
</template>
