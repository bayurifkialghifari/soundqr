<script setup lang="ts">
import { brandFor } from '~/lib/brand'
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

function brandLogo(source: NotificationSource): string {
  return brandFor(source.package, source.label) ?? ''
}
</script>

<template>
  <section>
    <div class="mb-1.5 flex items-end justify-between px-1">
      <h2 class="micro-label">Aplikasi dipantau</h2>
      <p class="text-[10.5px] text-muted-foreground">{{ enabledCount }} aktif</p>
    </div>

    <div class="overflow-hidden rounded-card bg-surface shadow-card">
      <div v-if="loading && !sources.length" class="px-4 py-8 text-center text-[12px] text-muted-foreground">
        Memuat sumber…
      </div>
      <div v-else class="divide-y divide-hairline">
        <div
          v-for="source in sources"
          :key="source.package"
          class="flex items-center gap-3 px-3.5 py-2.5"
        >
          <BrandMark
            v-if="brandLogo(source)"
            :id="brandLogo(source)"
            :label="source.label"
            :size="34"
          />
          <AppIcon
            v-else
            :package-name="source.package"
            :label="source.label"
            :src="source.icon"
            :size="34"
          />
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
