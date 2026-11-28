<script setup lang="ts">
import { getAppIcon } from '~/lib/native'

const props = withDefaults(
  defineProps<{
    packageName: string
    label: string
    size?: number
    src?: string | null
  }>(),
  { size: 28, src: null }
)

const loaded = ref<string | null>(props.src)
let request = 0

async function load() {
  if (props.src) {
    loaded.value = props.src
    return
  }

  loaded.value = null
  const current = ++request
  const icon = await getAppIcon(props.packageName)
  if (current === request) loaded.value = icon
}

watch([() => props.packageName, () => props.src], load, { immediate: true })
</script>

<template>
  <img
    v-if="loaded"
    :src="loaded"
    :alt="props.label"
    :width="props.size"
    :height="props.size"
    class="shrink-0 rounded-[28%] bg-raised object-cover"
    loading="lazy"
  />
  <span
    v-else
    class="grid shrink-0 place-items-center rounded-[28%] bg-raised font-semibold text-ink-soft"
    :style="{
      width: `${props.size}px`,
      height: `${props.size}px`,
      fontSize: `${props.size * 0.38}px`,
    }"
    aria-hidden="true"
  >
    {{ props.label.slice(0, 2).toUpperCase() }}
  </span>
</template>
