<script setup lang="ts">
defineProps<{ label?: string }>()
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.08em] whitespace-nowrap text-paper uppercase"
  >
    <slot>{{ label ?? 'QRIS utama' }}</slot>
  </span>
</template>
