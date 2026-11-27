<script setup lang="ts">
withDefaults(defineProps<{ label?: string; description?: string }>(), {})
</script>

<template>
  <section>
    <div v-if="label" class="mb-1.5 flex items-end justify-between gap-2 px-1">
      <h2 class="micro-label">{{ label }}</h2>
      <p v-if="description" class="text-[10.5px] text-muted-foreground">{{ description }}</p>
    </div>
    <div class="overflow-hidden rounded-card border border-hairline bg-surface">
      <div class="divide-y divide-hairline">
        <slot />
      </div>
    </div>
  </section>
</template>
