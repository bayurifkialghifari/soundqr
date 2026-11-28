<script setup lang="ts">
import { Check, Volume2 } from '@lucide/vue'
import { voiceDetail, voiceTitle } from '~/lib/tts/voice'
import type { DeviceVoice } from '~/lib/types'

const props = defineProps<{
  voices: DeviceVoice[]
  loading: boolean
}>()

const voice = defineModel<string | null>('voice', { required: true })

const emit = defineEmits<{ preview: [name: string | null] }>()

const options = computed(() =>
  props.voices.map((item, index) => ({
    name: item.name,
    title: voiceTitle(item.name, index),
    detail: voiceDetail(item.name),
  }))
)

function pick(name: string | null) {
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

      <div class="divide-y divide-hairline">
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
              Suara Indonesia bawaan mesin TTS perangkat.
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
