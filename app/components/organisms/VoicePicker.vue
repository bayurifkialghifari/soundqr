<script setup lang="ts">
import { Check, Sparkles, Volume2 } from '@lucide/vue'
import { isAndroid } from '~/lib/native'
import { NEURAL_VOICE, NEURAL_VOICE_MB, voiceDetail, voiceTitle } from '~/lib/tts/voice'
import type { DeviceVoice, SpeechStatus, VoiceModelStatus } from '~/lib/types'

const props = defineProps<{
  voices: DeviceVoice[]
  loading: boolean
  model: VoiceModelStatus
  speech: SpeechStatus
}>()

const voice = defineModel<string | null>('voice', { required: true })

const emit = defineEmits<{
  preview: [name: string | null]
  download: []
  remove: []
}>()

const options = computed(() =>
  props.voices.map((item, index) => ({
    name: item.name,
    title: voiceTitle(item.name, index),
    detail: voiceDetail(item.name),
  }))
)

function pick(name: string | null) {
  if (name === NEURAL_VOICE && !props.model.ready) {
    emit('download')
    return
  }
  voice.value = name
  emit('preview', name)
}
</script>

<template>
  <div>
    <section class="overflow-hidden rounded-card bg-surface shadow-float">
      <div class="flex items-center justify-between gap-2 px-4 pt-3.5 pb-1">
        <p class="micro-label">Suara pengumuman</p>
        <p class="text-[10.5px] text-muted-foreground">
          {{ loading ? 'Memuat…' : `${options.length} suara offline` }}
        </p>
      </div>

      <div
        v-if="!loading && !model.ready && (!speech.engineReady || !speech.indonesian)"
        class="border-y border-hairline bg-review-soft px-4 py-2.5"
      >
        <p class="text-[11px] leading-4 text-review">
          Perangkat ini tidak punya suara Indonesia. Unduh suara neural sekali agar
          pengumuman tetap berbunyi tanpa internet.
        </p>
      </div>

      <div class="divide-y divide-hairline">
        <template v-if="isAndroid()">
          <button
            type="button"
            class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors"
            :class="voice === NEURAL_VOICE ? 'bg-brand-soft/50' : 'hover:bg-raised/40'"
            @click="pick(NEURAL_VOICE)"
          >
            <span
              class="grid size-9 shrink-0 place-items-center rounded-xl"
              :class="voice === NEURAL_VOICE ? 'bg-brand text-white' : 'bg-raised text-brand'"
            >
              <Sparkles class="size-4" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block text-[13px] font-medium">Suara neural Indonesia</span>
              <span class="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                <template v-if="model.downloading">Mengunduh {{ model.progress }}%…</template>
                <template v-else-if="model.ready">
                  {{ NEURAL_VOICE_MB }} MB tersimpan. Tetap jalan tanpa internet.
                </template>
                <template v-else>
                  Unduh sekali {{ NEURAL_VOICE_MB }} MB, lalu tetap offline.
                </template>
              </span>
            </span>
            <span
              v-if="model.downloading"
              class="shrink-0 font-mono text-[11px] tabular-nums text-brand"
            >
              {{ model.progress }}%
            </span>
            <span
              v-else-if="voice === NEURAL_VOICE"
              class="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white"
            >
              <Check class="size-3" />
            </span>
            <span v-else class="shrink-0 text-[11px] font-medium text-brand">
              {{ model.ready ? 'Pakai' : 'Unduh' }}
            </span>
          </button>

          <div v-if="model.downloading" class="px-4 pb-3">
            <div class="h-1 overflow-hidden rounded-full bg-raised">
              <div
                class="h-full rounded-full bg-brand transition-all"
                :style="{ width: `${model.progress}%` }"
              />
            </div>
          </div>
          <div v-else-if="model.ready" class="px-4 pb-3">
            <button
              type="button"
              class="text-[10.5px] text-muted-foreground underline underline-offset-2"
              @click="emit('remove')"
            >
              Hapus model neural
            </button>
          </div>
        </template>

        <button
          type="button"
          class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors"
          :class="voice === null ? 'bg-brand-soft/50' : 'hover:bg-raised/40'"
          @click="pick(null)"
        >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-xl"
            :class="voice === null ? 'bg-brand text-white' : 'bg-raised text-muted-foreground'"
          >
            <Volume2 class="size-4" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-[13px] font-medium">Bawaan sistem</span>
            <span class="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
              <template v-if="!speech.engineReady">Mesin TTS perangkat tidak tersedia.</template>
              <template v-else-if="!speech.indonesian">
                Mesin TTS perangkat tidak punya suara Indonesia.
              </template>
              <template v-else>Suara Indonesia bawaan mesin TTS perangkat.</template>
            </span>
          </span>
          <span
            v-if="voice === null"
            class="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white"
          >
            <Check class="size-3" />
          </span>
        </button>

        <button
          v-for="item in options"
          :key="item.name"
          type="button"
          class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors"
          :class="voice === item.name ? 'bg-brand-soft/50' : 'hover:bg-raised/40'"
          @click="pick(item.name)"
        >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-xl"
            :class="voice === item.name ? 'bg-brand text-white' : 'bg-raised text-muted-foreground'"
          >
            <Volume2 class="size-4" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-[13px] font-medium">{{ item.title }}</span>
            <span class="mt-0.5 block font-mono text-[10.5px] text-muted-foreground">
              {{ item.detail }}
            </span>
          </span>
          <span
            v-if="voice === item.name"
            class="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white"
          >
            <Check class="size-3" />
          </span>
        </button>
      </div>

      <p v-if="!loading && !options.length" class="px-4 py-3 text-[11px] leading-4 text-muted-foreground">
        Perangkat ini hanya punya suara bawaan. Pasang paket suara Indonesia di pengaturan
        teks-ke-suara Android untuk menambah pilihan.
      </p>
    </section>
    <p class="mt-1.5 px-1 text-[10.5px] text-muted-foreground">
      Ketuk suara untuk memilih sekaligus mendengarkan contohnya.
    </p>
  </div>
</template>
