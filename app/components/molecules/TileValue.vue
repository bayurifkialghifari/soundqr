<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '~/lib/utils'

withDefaults(
  defineProps<{
    amount: number
    size?: 'lg' | 'xl' | 'display'
    caption?: string
    invert?: boolean
    tone?: 'default' | 'paid' | 'muted'
    class?: HTMLAttributes['class']
  }>(),
  { size: 'xl', tone: 'default', invert: false }
)
</script>

<template>
  <div>
    <Money
      :amount="amount"
      :size="size"
      :tone="tone"
      :class="cn('block', $props.class)"
    />
    <p
      v-if="caption"
      class="mt-1 text-[11px] leading-4"
      :class="invert ? 'text-hero-foreground/60' : 'text-muted-foreground'"
    >
      {{ caption }}
    </p>
  </div>
</template>
