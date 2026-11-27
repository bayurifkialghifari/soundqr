<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '~/lib/utils'

withDefaults(
  defineProps<{
    invert?: boolean
    class?: HTMLAttributes['class']
  }>(),
  { invert: false }
)
</script>

<template>
  <p
    :class="
      cn(
        'text-[10.5px] font-semibold tracking-[0.09em] uppercase',
        invert ? 'text-hero-foreground/60' : 'text-muted-foreground',
        $props.class
      )
    "
  >
    <slot />
  </p>
</template>
