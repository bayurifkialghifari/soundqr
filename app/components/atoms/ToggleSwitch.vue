<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean
  disabled?: boolean
  label?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

function toggle() {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="props.modelValue"
    :aria-label="props.label"
    :disabled="props.disabled"
    class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 disabled:opacity-40"
    :class="props.modelValue ? 'border-paid bg-paid' : 'border-hairline bg-ink/15'"
    @click="toggle"
  >
    <span
      class="block size-4 rounded-full bg-white shadow-sm transition-transform duration-200 dark:bg-[#0d1a14]"
      :class="props.modelValue ? 'translate-x-[22px]' : 'translate-x-[3px]'"
      :style="!props.modelValue ? 'background:#fbfaf6' : ''"
    />
  </button>
</template>
