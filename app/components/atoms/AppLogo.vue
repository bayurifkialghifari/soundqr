<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    size?: number
    tone?: 'ink' | 'paper'
    withSound?: boolean
  }>(),
  { size: 40, tone: 'ink', withSound: true }
)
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
    <rect
      width="64"
      height="64"
      rx="14"
      :fill="props.tone === 'ink' ? '#17181A' : '#F4F1EA'"
    />
    <g :fill="props.tone === 'ink' ? '#F4F1EA' : '#17181A'">
      <rect x="12" y="12" width="16" height="16" rx="3" fill="none" stroke-width="3" :stroke="props.tone === 'ink' ? '#F4F1EA' : '#17181A'" />
      <rect x="17" y="17" width="6" height="6" rx="1" />
      <rect x="36" y="12" width="16" height="16" rx="3" fill="none" stroke-width="3" :stroke="props.tone === 'ink' ? '#F4F1EA' : '#17181A'" />
      <rect x="41" y="17" width="6" height="6" rx="1" />
      <rect x="12" y="36" width="16" height="16" rx="3" fill="none" stroke-width="3" :stroke="props.tone === 'ink' ? '#F4F1EA' : '#17181A'" />
      <rect x="17" y="41" width="6" height="6" rx="1" />
      <rect x="36" y="36" width="4" height="4" rx="1" />
      <rect x="44" y="36" width="4" height="4" rx="1" />
      <rect x="36" y="44" width="4" height="4" rx="1" />
      <rect x="44" y="44" width="4" height="4" rx="1" />
    </g>
    <g v-if="props.withSound" fill="#6FD3A3">
      <rect x="26" y="28" width="3" height="8" rx="1.5" />
      <rect x="31" y="25" width="3" height="14" rx="1.5" />
      <rect x="36" y="29" width="3" height="6" rx="1.5" />
    </g>
  </svg>
</template>
