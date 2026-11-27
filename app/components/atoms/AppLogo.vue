<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    size?: number
    tone?: 'ink' | 'paper'
    withSound?: boolean
  }>(),
  { size: 40, tone: 'ink', withSound: true }
)

const background = computed(() => (props.tone === 'ink' ? '#0b4a8f' : '#ffffff'))
const glyph = computed(() => (props.tone === 'ink' ? '#ffffff' : '#0b4a8f'))
const accent = computed(() => (props.tone === 'ink' ? '#5eead4' : '#0e8f83'))
</script>

<template>
  <svg
    :width="props.size"
    :height="props.size"
    viewBox="0 0 64 64"
    role="img"
    aria-label="SoundQR"
    class="shrink-0"
  >
    <rect width="64" height="64" rx="16" :fill="background" />
    <g :fill="glyph" :stroke="glyph">
      <rect x="12" y="12" width="16" height="16" rx="3.5" fill="none" stroke-width="3.4" />
      <rect x="17" y="17" width="6" height="6" rx="1.2" stroke="none" />
      <rect x="36" y="12" width="16" height="16" rx="3.5" fill="none" stroke-width="3.4" />
      <rect x="41" y="17" width="6" height="6" rx="1.2" stroke="none" />
      <rect x="12" y="36" width="16" height="16" rx="3.5" fill="none" stroke-width="3.4" />
      <rect x="17" y="41" width="6" height="6" rx="1.2" stroke="none" />
      <rect x="36" y="36" width="4" height="4" rx="1.2" stroke="none" />
      <rect x="44" y="36" width="4" height="4" rx="1.2" stroke="none" />
      <rect x="36" y="44" width="4" height="4" rx="1.2" stroke="none" />
      <rect x="44" y="44" width="4" height="4" rx="1.2" stroke="none" />
    </g>
    <g v-if="props.withSound" :fill="accent">
      <rect x="26" y="28" width="3" height="8" rx="1.5" />
      <rect x="31" y="25" width="3" height="14" rx="1.5" />
      <rect x="36" y="29" width="3" height="6" rx="1.5" />
    </g>
  </svg>
</template>
