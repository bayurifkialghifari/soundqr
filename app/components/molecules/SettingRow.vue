<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'

withDefaults(
  defineProps<{
    label: string
    description?: string
    to?: string
    clickable?: boolean
    danger?: boolean
  }>(),
  { clickable: false, danger: false }
)
</script>

<template>
  <component
    :is="to ? 'NuxtLink' : clickable ? 'button' : 'div'"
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
      class="grid size-9 shrink-0 place-items-center rounded-md bg-raised text-muted-foreground"
      :class="danger ? 'bg-danger-soft text-danger' : ''"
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
