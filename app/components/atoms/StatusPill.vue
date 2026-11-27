<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '~/lib/utils'

const props = withDefaults(
  defineProps<{
    tone?: 'paid' | 'review' | 'danger' | 'neutral' | 'ink'
    size?: 'sm' | 'md'
    dot?: boolean
    class?: HTMLAttributes['class']
  }>(),
  { tone: 'neutral', size: 'sm', dot: false }
)

const tones: Record<string, string> = {
  paid: 'bg-paid-soft text-paid',
  review: 'bg-review-soft text-review',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-raised text-muted-foreground',
  ink: 'bg-ink text-paper',
}
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap',
        props.size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[12px]',
        tones[props.tone],
        props.class
      )
    "
  >
    <span
      v-if="props.dot"
      class="size-1.5 rounded-full"
      :class="{
        'bg-paid': props.tone === 'paid',
        'bg-review': props.tone === 'review',
        'bg-danger': props.tone === 'danger',
        'bg-muted-foreground': props.tone === 'neutral',
        'bg-paper': props.tone === 'ink',
      }"
    />
    <slot />
  </span>
</template>
