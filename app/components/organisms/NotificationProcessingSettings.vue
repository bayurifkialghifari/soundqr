<script setup lang="ts">
import { Mic } from '@lucide/vue'
import type { AppSettings } from '~/lib/types'

defineProps<{
  settings: AppSettings
  captureActive: boolean
  captureRemaining: string
}>()

const emit = defineEmits<{
  sensitivity: [value: 'strict' | 'normal']
  dedupe: [seconds: number]
  review: [value: boolean]
  capture: []
}>()
</script>

<template>
  <SettingsGroup label="Pemrosesan">
    <div class="px-4 py-3">
      <p class="text-[12.5px] font-medium">Tingkat kepekaan</p>
      <div class="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-raised/60 p-1">
        <button
          type="button"
          class="rounded-md py-1.5 text-[12px] font-medium transition-colors"
          :class="settings.sensitivity === 'normal' ? 'bg-surface text-foreground shadow-sm' : 'text-muted-foreground'"
          @click="emit('sensitivity', 'normal')"
        >
          Normal
        </button>
        <button
          type="button"
          class="rounded-md py-1.5 text-[12px] font-medium transition-colors"
          :class="settings.sensitivity === 'strict' ? 'bg-surface text-foreground shadow-sm' : 'text-muted-foreground'"
          @click="emit('sensitivity', 'strict')"
        >
          Ketat
        </button>
      </div>
      <p class="mt-1.5 text-[11px] leading-4 text-muted-foreground">
        Normal mengumumkan keyakinan ≥60%. Ketat ≥75% untuk mengurangi salah baca.
      </p>
    </div>

    <div class="flex items-center gap-3 px-4 py-3">
      <div class="min-w-0 flex-1">
        <p class="text-[12.5px] font-medium">Jendela anti-repost</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">
          Notifikasi yang persis sama (repost) tidak dibacakan ulang dalam waktu
          ini. Pembayaran berulang dengan nominal sama selalu dicatat dan
          dibacakan. Pilih Nonaktif untuk membacakan repost juga.
        </p>
      </div>
      <select
        :value="settings.dedupeWindowSec"
        class="h-9 rounded-md border border-hairline bg-surface px-2 text-[12px]"
        aria-label="Jendela anti-repost"
        @change="emit('dedupe', Number(($event.target as HTMLSelectElement).value))"
      >
        <option :value="0">Nonaktif</option>
        <option :value="15">15 detik</option>
        <option :value="30">30 detik</option>
        <option :value="60">1 menit</option>
        <option :value="90">90 detik</option>
        <option :value="180">3 menit</option>
        <option :value="300">5 menit</option>
      </select>
    </div>

    <div class="flex items-center gap-3 px-4 py-3">
      <div class="min-w-0 flex-1">
        <p class="text-[12.5px] font-medium">Antrekan keyakinan rendah</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">Simpan untuk ditinjau, jangan disuarakan.</p>
      </div>
      <ToggleSwitch
        :model-value="settings.reviewLowConfidence"
        label="Antrekan keyakinan rendah"
        @update:model-value="emit('review', $event)"
      />
    </div>

    <div class="flex items-center gap-3 px-4 py-3">
      <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-cta/10 text-cta">
        <Mic class="size-4" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[12.5px] font-medium">Rekam notifikasi 10 menit</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">
          <template v-if="captureActive">Merekam · {{ captureRemaining }} lagi</template>
          <template v-else>Untuk menemukan format notifikasi aplikasi baru.</template>
        </p>
      </div>
      <Button size="sm" :variant="captureActive ? 'destructive' : 'outline'" @click="emit('capture')">
        {{ captureActive ? 'Stop' : 'Rekam' }}
      </Button>
    </div>
  </SettingsGroup>
</template>
