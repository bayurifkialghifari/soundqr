<script setup lang="ts">
const route = useRoute()

const isCashier = computed(() => route.path === '/kasir')
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <main
      class="flex-1"
      :class="isCashier ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-24' : 'pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-24'"
    >
      <slot />
    </main>
    <BottomNav />
  </div>
</template>
