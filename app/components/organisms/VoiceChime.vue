<script setup lang="ts">
import { Play, RefreshCw, Upload, Volume2 } from '@lucide/vue'

defineProps<{
  name: string | null
  custom: boolean
}>()

const enabled = defineModel<boolean>('enabled', { required: true })
const volume = defineModel<number>('volume', { required: true })

const emit = defineEmits<{ pick: []; remove: []; preview: [] }>()
</script>

<template>
  <SettingsGroup label="Suara masuk">
    <div class="space-y-3 px-4 py-3.5">
      <div class="flex items-center gap-3">
        <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-paid-soft text-paid">
          <Volume2 class="size-[18px]" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-[13px] font-medium leading-tight">Cengkreng sebelum pengumuman</p>
          <p class="mt-0.5 truncate text-[11px] text-muted-foreground">
            {{ custom ? name : 'Suara bawaan SoundQR' }}
          </p>
        </div>
        <ToggleSwitch v-model="enabled" label="Suara masuk" />
      </div>

      <div class="flex gap-2">
        <Button variant="outline" size="sm" class="flex-1" @click="emit('preview')">
          <Play class="size-4" />
          Coba
        </Button>
        <Button variant="outline" size="sm" class="flex-1" @click="emit('pick')">
          <Upload class="size-4" />
          {{ custom ? 'Ganti suara' : 'Pilih suara' }}
        </Button>
      </div>

      <button
        v-if="custom"
        type="button"
        class="flex w-full items-center justify-center gap-1.5 rounded-md py-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        @click="emit('remove')"
      >
        <RefreshCw class="size-3.5" />
        Pakai suara bawaan
      </button>

      <div>
        <div class="flex items-center justify-between">
          <label class="text-[12.5px] font-medium" for="chime-volume">Volume suara masuk</label>
          <span class="font-mono text-[11px] text-muted-foreground">
            {{ Math.round(volume * 100) }}%
          </span>
        </div>
        <input
          id="chime-volume"
          v-model.number="volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          class="mt-2 w-full accent-[var(--brand)]"
        />
      </div>

      <p class="text-[10.5px] leading-4 text-muted-foreground">
        Unggah MP3, WAV, OGG, atau M4A. Maksimal 4 MB di Android.
      </p>
    </div>
  </SettingsGroup>
</template>
