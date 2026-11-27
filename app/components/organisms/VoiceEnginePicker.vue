<script setup lang="ts">
import { Check, Volume2 } from '@lucide/vue'
import type { TtsEngine } from '~/lib/types'

defineProps<{
  engines: ReadonlyArray<{ id: TtsEngine; label: string; hint: string }>
}>()

const engine = defineModel<TtsEngine>('engine', { required: true })
</script>

<template>
  <section>
    <h2 class="micro-label mb-1.5 px-1">Mesin suara</h2>
    <div class="space-y-2">
      <button
        v-for="item in engines"
        :key="item.id"
        type="button"
        class="flex w-full items-start gap-3 rounded-card border px-3.5 py-3 text-left transition-colors"
        :class="engine === item.id ? 'border-ink bg-surface' : 'border-hairline bg-surface/60'"
        @click="engine = item.id"
      >
        <span
          class="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md"
          :class="engine === item.id ? 'bg-ink text-paper' : 'bg-raised text-muted-foreground'"
        >
          <Volume2 class="size-4" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-1.5 text-[13px] font-medium">
            {{ item.label }}
            <Check v-if="engine === item.id" class="size-3.5 text-paid" />
          </span>
          <span class="mt-0.5 block text-[11px] leading-4 text-muted-foreground">{{ item.hint }}</span>
        </span>
      </button>
    </div>
    <p class="mt-1.5 px-1 text-[10.5px] text-muted-foreground">
      Mesin aktif: {{ engine === 'piper' ? 'Piper' : 'Sistem' }} · pengumuman tetap jalan saat layar mati.
    </p>
  </section>
</template>
