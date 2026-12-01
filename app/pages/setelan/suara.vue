<script setup lang="ts">
const {
  presets,
  characters,
  voices,
  voicesLoading,
  voiceModel,
  speech,
  draft,
  speaking,
  init,
  dispose,
  choosePreset,
  test,
  testCustom,
  selectVoice,
  downloadVoice,
  removeVoice,
  applyCharacter,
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
          <VoicePicker
            v-model:voice="draft.voice"
            :voices="voices"
            :loading="voicesLoading"
            :model="voiceModel"
            :speech="speech"
            @preview="selectVoice"
            @download="downloadVoice"
            @remove="removeVoice"
          />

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
            :characters="characters"
            @character="applyCharacter"
          />

          <VoicePreview :speaking="speaking" @test="test" @custom="testCustom" @stop="stop" />
        </div>
      </div>

      <p class="mt-5 px-1 text-[10.5px] leading-4 text-muted-foreground">
        Suara bawaan memakai mesin teks-ke-suara perangkat. Suara neural diunduh sekali
        lalu dipakai sepenuhnya offline. Perubahan tersimpan otomatis.
      </p>
    </div>
  </div>
</template>
