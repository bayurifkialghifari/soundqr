<script setup lang="ts">
import type { Fixture } from '~/composables/useSimulator'

defineProps<{
  fixtures: Fixture[]
  loadingFixture: string | null
}>()

const emit = defineEmits<{ pick: [fixture: Fixture] }>()
</script>

<template>
  <section>
    <div class="mb-1.5 flex items-end justify-between px-1">
      <h2 class="micro-label">Contoh notifikasi</h2>
      <p class="text-[10.5px] text-muted-foreground">{{ fixtures.length }} contoh</p>
    </div>
    <div class="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      <button
        v-for="fixture in fixtures"
        :key="fixture.id"
        type="button"
        class="shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-colors"
        :class="
          loadingFixture === fixture.id
            ? 'bg-brand text-white'
            : 'bg-surface text-muted-foreground shadow-card hover:text-foreground'
        "
        @click="emit('pick', fixture)"
      >
        {{ fixture.id }}
      </button>
    </div>
  </section>
</template>
