<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'paid' | 'review' | 'danger' | 'neutral' | 'brand'
  }>(),
  { tone: 'neutral' }
)

const tones: Record<string, string> = {
  paid: 'bg-paid',
  review: 'bg-review',
  danger: 'bg-danger',
  neutral: 'bg-muted-foreground/60',
  brand: 'bg-brand',
}
</script>

<template>
  <span class="inline-flex items-center gap-1.5 text-[11px] font-medium">
    <span class="size-1.5 shrink-0 rounded-full" :class="tones[tone]" aria-hidden="true" />
    <slot />
  </span>
</template>
