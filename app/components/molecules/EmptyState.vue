<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
  }>(),
  {}
)
</script>

<template>
  <div class="flex flex-col items-center px-6 py-10 text-center">
    <div
      v-if="$slots.icon"
      class="mb-4 grid size-14 place-items-center rounded-full border border-dashed border-hairline bg-surface text-muted-foreground"
    >
      <slot name="icon" />
    </div>
    <h2 class="text-[15px] font-semibold tracking-tight">{{ title }}</h2>
    <p v-if="description" class="mt-1.5 max-w-[19rem] text-[12.5px] leading-5 text-muted-foreground">
      {{ description }}
    </p>
    <div v-if="$slots.default" class="mt-5 flex flex-wrap items-center justify-center gap-2">
      <slot />
    </div>
  </div>
</template>
