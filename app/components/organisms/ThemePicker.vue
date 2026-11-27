<script setup lang="ts">
import type { Component } from 'vue'
import type { AppSettings } from '~/lib/types'

defineProps<{
  theme: AppSettings['theme']
  themes: ReadonlyArray<{ id: AppSettings['theme']; label: string; icon: Component }>
}>()

const emit = defineEmits<{ select: [theme: AppSettings['theme']] }>()
</script>

<template>
  <section>
    <p class="micro-label mb-1.5 px-1">Tampilan</p>
    <div class="grid grid-cols-3 gap-1 rounded-xl border border-hairline bg-raised/50 p-1">
      <button
        v-for="item in themes"
        :key="item.id"
        type="button"
        class="flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12px] font-medium transition-colors"
        :class="theme === item.id ? 'bg-surface text-foreground shadow-sm' : 'text-muted-foreground'"
        @click="emit('select', item.id)"
      >
        <component :is="item.icon" class="size-3.5" />
        {{ item.label }}
      </button>
    </div>
  </section>
</template>
