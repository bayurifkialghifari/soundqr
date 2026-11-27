<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '~/lib/utils'

const props = withDefaults(
  defineProps<{
    label?: string
    title?: string
    description?: string
    padded?: boolean
    class?: HTMLAttributes['class']
  }>(),
  { padded: true }
)
</script>

<template>
  <section
    :class="
      cn(
        'overflow-hidden rounded-card border border-hairline bg-surface',
        props.class
      )
    "
  >
    <header
      v-if="props.label || props.title || $slots.actions"
      class="flex items-start justify-between gap-3 px-4 pt-3.5"
      :class="props.padded ? '' : 'pb-0'"
    >
      <div class="min-w-0">
        <p v-if="props.label" class="micro-label">{{ props.label }}</p>
        <h2 v-if="props.title" class="mt-0.5 text-[15px] font-semibold tracking-tight">
          {{ props.title }}
        </h2>
        <p v-if="props.description" class="mt-1 text-[12.5px] leading-5 text-muted-foreground">
          {{ props.description }}
        </p>
      </div>
      <slot name="actions" />
    </header>
    <div :class="props.padded ? 'p-4 pt-3' : ''">
      <slot />
    </div>
    <slot name="footer" />
  </section>
</template>
