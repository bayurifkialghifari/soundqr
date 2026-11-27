<script setup lang="ts">
const route = useRoute()

const isCashier = computed(() => route.path === '/kasir')
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <main
      class="flex-1"
      :class="isCashier ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))]' : 'pb-[calc(5rem+env(safe-area-inset-bottom))]'"
    >
      <slot />
    </main>
    <BottomNav />
  </div>
</template>
