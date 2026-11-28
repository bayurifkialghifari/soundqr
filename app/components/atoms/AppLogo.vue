<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    size?: number
    tone?: 'ink' | 'paper'
  }>(),
  { size: 40, tone: 'ink' }
)

const background = computed(() => (props.tone === 'ink' ? '#0e5f57' : '#f6f3ea'))
const glyph = computed(() => (props.tone === 'ink' ? '#f6f3ea' : '#0e5f57'))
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
    <rect width="64" height="64" rx="15" :fill="background" />
    <g :fill="glyph">
      <rect
        x="10"
        y="18"
        width="22"
        height="22"
        rx="5.5"
        fill="none"
        :stroke="glyph"
        stroke-width="4.6"
      />
      <rect x="17" y="25" width="8" height="8" rx="2.2" />
      <rect x="35.5" y="26" width="4.6" height="12" rx="2.3" />
      <rect x="42.9" y="20" width="4.6" height="24" rx="2.3" />
      <rect x="50.3" y="27" width="4.6" height="10" rx="2.3" />
    </g>
  </svg>
</template>
