<script setup lang="ts">
import { Check, Volume2 } from '@lucide/vue'
import type { TtsEngine } from '~/lib/types'

const props = defineProps<{
  engines: ReadonlyArray<{ id: TtsEngine; label: string; hint: string }>
}>()

const engine = defineModel<TtsEngine>('engine', { required: true })

const activeLabel = computed(
  () => props.engines.find((item) => item.id === engine.value)?.label ?? 'Sistem'
)
</script>

<template>
  <div>
    <section class="overflow-hidden rounded-card bg-surface shadow-float">
      <div class="flex items-center justify-between gap-2 px-4 pt-3.5 pb-1">
        <p class="micro-label">Mesin suara</p>
        <p class="text-[10.5px] text-muted-foreground">{{ activeLabel }}</p>
      </div>

      <div class="divide-y divide-hairline">
        <button
          v-for="item in engines"
          :key="item.id"
          type="button"
          class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors"
          :class="engine === item.id ? 'bg-brand-soft/50' : 'hover:bg-raised/40'"
          @click="engine = item.id"
        >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-xl"
            :class="engine === item.id ? 'bg-brand text-white' : 'bg-raised text-muted-foreground'"
          >
            <Volume2 class="size-4" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-[13px] font-medium">{{ item.label }}</span>
            <span class="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
              {{ item.hint }}
            </span>
          </span>
          <span
            v-if="engine === item.id"
            class="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white"
          >
            <Check class="size-3" />
          </span>
        </button>
      </div>
    </section>
    <p class="mt-1.5 px-1 text-[10.5px] text-muted-foreground">
      Pengumuman tetap jalan saat layar mati.
    </p>
  </div>
</template>
