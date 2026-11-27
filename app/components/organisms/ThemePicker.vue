<script setup lang="ts">
import type { Component } from 'vue'
import type { AppSettings } from '~/lib/types'

const props = defineProps<{
  theme: AppSettings['theme']
  themes: ReadonlyArray<{ id: AppSettings['theme']; label: string; icon: Component }>
}>()

const emit = defineEmits<{ select: [theme: AppSettings['theme']] }>()

const activeLabel = computed(
  () => props.themes.find((item) => item.id === props.theme)?.label ?? 'Sistem'
)
</script>

<template>
  <BentoTile padding="sm" class="flex min-h-[96px] flex-col justify-between border-0 shadow-card">
    <div class="flex items-center justify-between">
      <TileLabel>Tema</TileLabel>
      <span class="text-[10.5px] text-muted-foreground">{{ activeLabel }}</span>
    </div>
    <div class="grid grid-cols-3 gap-1 rounded-lg border border-hairline bg-paper p-1">
      <button
        v-for="item in themes"
        :key="item.id"
        type="button"
        class="grid h-8 place-items-center rounded-md transition-colors"
        :class="
          theme === item.id
            ? 'bg-surface text-foreground '
            : 'text-muted-foreground hover:text-foreground'
        "
        :aria-label="item.label"
        :title="item.label"
        @click="emit('select', item.id)"
      >
        <component :is="item.icon" class="size-4" />
      </button>
    </div>
  </BentoTile>
</template>
