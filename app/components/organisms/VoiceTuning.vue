<script setup lang="ts">
import { Volume2, VolumeX } from '@lucide/vue'
import type { VoiceCharacter } from '~/lib/tts/voice'

defineProps<{ characters: VoiceCharacter[] }>()

const emit = defineEmits<{ character: [id: string] }>()

const speed = defineModel<number>('speed', { required: true })
const pitch = defineModel<number>('pitch', { required: true })
const volume = defineModel<number>('volume', { required: true })

function apply(id: string) {
  emit('character', id)
}
</script>

<template>
  <SettingsGroup label="Karakter suara">
    <div class="space-y-4 px-4 py-3.5">
      <div>
        <p class="text-[12.5px] font-medium">Preset</p>
        <div class="mt-2 grid grid-cols-3 gap-2">
          <button
            v-for="item in characters"
            :key="item.id"
            type="button"
            class="rounded-xl border px-2 py-2 text-center transition-colors"
            :class="
              Math.abs(speed - item.speed) < 0.01 && Math.abs(pitch - item.pitch) < 0.01
                ? 'border-brand bg-brand-soft/60 text-brand'
                : 'border-hairline text-muted-foreground hover:bg-raised/50'
            "
            @click="apply(item.id)"
          >
            <span class="block text-[12px] font-medium">{{ item.label }}</span>
            <span class="mt-0.5 block text-[10px]">{{ item.hint }}</span>
          </button>
        </div>
      </div>
      <div>
        <div class="flex items-center justify-between">
          <label class="text-[12.5px] font-medium" for="speed">Kecepatan</label>
          <span class="font-mono text-[11px] text-muted-foreground">{{ speed.toFixed(2) }}×</span>
        </div>
        <input
          id="speed"
          v-model.number="speed"
          type="range"
          min="0.6"
          max="1.4"
          step="0.05"
          class="mt-2 w-full accent-[var(--brand)]"
        />
      </div>
      <div>
        <div class="flex items-center justify-between">
          <label class="text-[12.5px] font-medium" for="pitch">Nada</label>
          <span class="font-mono text-[11px] text-muted-foreground">{{ pitch.toFixed(2) }}</span>
        </div>
        <input
          id="pitch"
          v-model.number="pitch"
          type="range"
          min="0.7"
          max="1.3"
          step="0.05"
          class="mt-2 w-full accent-[var(--brand)]"
        />
      </div>
      <div>
        <div class="flex items-center justify-between">
          <label class="text-[12.5px] font-medium" for="volume">Volume</label>
          <span class="font-mono text-[11px] text-muted-foreground">{{ Math.round(volume * 100) }}%</span>
        </div>
        <div class="mt-2 flex items-center gap-2">
          <VolumeX class="size-3.5 text-muted-foreground" />
          <input
            id="volume"
            v-model.number="volume"
            type="range"
            min="0"
            max="1"
            step="0.05"
            class="w-full accent-[var(--brand)]"
          />
          <Volume2 class="size-3.5 text-muted-foreground" />
        </div>
      </div>
    </div>
  </SettingsGroup>
</template>
