<script setup lang="ts">
import type { NotificationSource } from '~/lib/types'

defineProps<{
  sources: NotificationSource[]
  loading: boolean
  enabledCount: number
}>()

const emit = defineEmits<{
  edit: [source: NotificationSource]
  toggle: [source: NotificationSource, value: boolean]
}>()
</script>

<template>
  <section>
    <div class="mb-1.5 flex items-end justify-between px-1">
      <h2 class="micro-label">Aplikasi dipantau</h2>
      <p class="text-[10.5px] text-muted-foreground">{{ enabledCount }} aktif</p>
    </div>

    <div class="overflow-hidden rounded-card border border-hairline bg-surface">
      <div v-if="loading && !sources.length" class="px-4 py-8 text-center text-[12px] text-muted-foreground">
        Memuat sumber…
      </div>
      <div v-else class="divide-y divide-hairline">
        <div
          v-for="source in sources"
          :key="source.package"
          class="flex items-center gap-3 px-3.5 py-2.5"
        >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-md text-[12px] font-semibold uppercase"
            :class="source.enabled ? 'bg-paid-soft text-paid' : 'bg-raised text-muted-foreground'"
          >
            {{ source.label.slice(0, 2) }}
          </span>
          <button type="button" class="min-w-0 flex-1 text-left" @click="emit('edit', source)">
            <span class="block truncate text-[13px] font-medium">{{ source.label }}</span>
            <span class="mt-0.5 block truncate font-mono text-[10.5px] text-muted-foreground">
              {{ source.package }}{{ source.custom ? ' · kustom' : '' }}
            </span>
          </button>
          <ToggleSwitch
            :model-value="source.enabled"
            :label="`Pantau ${source.label}`"
            @update:model-value="emit('toggle', source, $event)"
          />
        </div>
      </div>
    </div>
    <p class="mt-1.5 px-1 text-[10.5px] text-muted-foreground">
      Ketuk nama aplikasi untuk mengubah kata kunci dan pengecualian.
    </p>
  </section>
</template>
