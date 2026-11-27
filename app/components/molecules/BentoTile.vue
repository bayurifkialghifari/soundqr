<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '~/lib/utils'

const props = withDefaults(
  defineProps<{
    span?: '1' | 'wide' | 'tall' | 'hero'
    tone?: 'surface' | 'dark' | 'brand' | 'review' | 'dashed' | 'plain'
    padding?: 'none' | 'sm' | 'md'
    as?: 'div' | 'section' | 'article' | 'button' | 'a'
    class?: HTMLAttributes['class']
  }>(),
  { span: '1', tone: 'surface', padding: 'sm', as: 'div' }
)

const spans: Record<string, string> = {
  '1': '',
  wide: 'col-span-2',
  tall: 'row-span-2',
  hero: 'col-span-2 row-span-2',
}

const tones: Record<string, string> = {
  surface: 'border-hairline bg-surface text-foreground',
  dark: 'border-hero bg-hero text-hero-foreground',
  brand: 'border-brand/20 bg-brand-soft text-foreground',
  review: 'border-review/25 bg-review-soft text-foreground',
  dashed: 'border-dashed border-hairline bg-transparent text-foreground',
  plain: 'border-transparent bg-transparent text-foreground',
}

const paddings: Record<string, string> = {
  none: '',
  sm: 'p-3.5',
  md: 'p-5',
}

const classes = computed(() =>
  cn(
    'relative overflow-hidden rounded-card border text-left',
    spans[props.span],
    tones[props.tone],
    paddings[props.padding],
    props.class
  )
)
</script>

<template>
  <component :is="props.as" :class="classes">
    <slot />
  </component>
</template>
