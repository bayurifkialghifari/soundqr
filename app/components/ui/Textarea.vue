<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '~/lib/utils'

defineProps<{
  class?: HTMLAttributes['class']
}>()

const model = defineModel<string | null>()
</script>

<template>
  <textarea
    :value="model ?? ''"
    :class="
      cn(
        'flex min-h-24 w-full rounded-md border border-input bg-surface px-3 py-2 text-[15px] leading-6 text-foreground shadow-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50',
        $props.class
      )
    "
    @input="model = ($event.target as HTMLTextAreaElement).value"
  />
</template>
