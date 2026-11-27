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
    <h2 class="micro-label mb-1.5 px-1">Contoh notifikasi</h2>
    <div class="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      <button
        v-for="fixture in fixtures"
        :key="fixture.id"
        type="button"
        class="shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-colors"
        :class="
          loadingFixture === fixture.id
            ? 'border-ink bg-ink text-paper'
            : 'border-hairline bg-surface text-muted-foreground hover:border-ink hover:text-foreground'
        "
        @click="emit('pick', fixture)"
      >
        {{ fixture.id }}
      </button>
    </div>
  </section>
</template>
