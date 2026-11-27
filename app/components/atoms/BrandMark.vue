<script setup lang="ts">
withDefaults(defineProps<{ id: string; size?: number; label?: string }>(), { size: 32 })

const logos: Record<string, string> = {
  dana: '/brands/dana.png',
  gopay: '/brands/gopay.png',
  gobiz: '/brands/gopay.png',
  shopeepay: '/brands/shopeepay.png',
  ovo: '/brands/ovo.png',
  bca: '/brands/bca.png',
  livin: '/brands/mandiri.png',
  brimo: '/brands/bri.png',
  jago: '/brands/jago.png',
  seabank: '/brands/seabank.png',
}
</script>

<template>
  <img
    v-if="logos[id]"
    :src="logos[id]"
    :alt="label || id"
    :width="size"
    :height="size"
    class="shrink-0 rounded-[28%] object-contain"
    loading="eager"
  />
  <span
    v-else
    class="grid shrink-0 place-items-center rounded-[28%] bg-raised font-semibold text-ink-soft"
    :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.38}px` }"
    aria-hidden="true"
  >
    {{ (label || id).slice(0, 2).toUpperCase() }}
  </span>
</template>
