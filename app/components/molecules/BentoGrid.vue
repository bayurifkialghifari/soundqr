<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '~/lib/utils'

withDefaults(
  defineProps<{
    class?: HTMLAttributes['class']
  }>(),
  {}
)
</script>

<template>
  <div :class="cn('grid grid-cols-2 gap-2.5', $props.class)">
    <slot />
  </div>
</template>
