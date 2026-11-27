<script setup lang="ts">
import { NuxtLink } from '#components'
import { ChevronRight } from '@lucide/vue'

type Tone = 'neutral' | 'brand' | 'blue' | 'violet' | 'paid' | 'review' | 'cta'

const tones: Record<Tone, string> = {
  neutral: 'bg-raised text-muted-foreground',
  brand: 'bg-brand-soft text-brand',
  blue: 'bg-blue-soft text-blue',
  violet: 'bg-violet-soft text-violet',
  paid: 'bg-paid-soft text-paid',
  review: 'bg-review-soft text-review',
  cta: 'bg-cta/10 text-cta',
}

withDefaults(
  defineProps<{
    label: string
    description?: string
    to?: string
    clickable?: boolean
    danger?: boolean
    tone?: Tone
  }>(),
  { clickable: false, danger: false, tone: 'neutral' }
)
</script>

<template>
  <component
    :is="to ? NuxtLink : clickable ? 'button' : 'div'"
    :to="to"
    :type="clickable && !to ? 'button' : undefined"
    class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors"
    :class="[
      to || clickable ? 'hover:bg-raised/60 active:bg-raised' : '',
      danger ? 'text-danger' : 'text-foreground',
    ]"
  >
    <span
      v-if="$slots.icon"
      class="grid size-9 shrink-0 place-items-center rounded-xl"
      :class="danger ? 'bg-danger-soft text-danger' : tones[tone]"
    >
      <slot name="icon" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block text-[14px] font-medium leading-5">{{ label }}</span>
      <span v-if="description" class="mt-0.5 block text-[12px] leading-4 text-muted-foreground">
        {{ description }}
      </span>
    </span>
    <slot name="value" />
    <ChevronRight v-if="to" class="size-4 shrink-0 text-muted-foreground/70" />
    <slot />
  </component>
</template>
