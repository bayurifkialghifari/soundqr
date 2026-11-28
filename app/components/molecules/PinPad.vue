<script setup lang="ts">
import { Delete } from '@lucide/vue'

const props = withDefaults(
  defineProps<{
    length?: number
    disabled?: boolean
    error?: boolean
  }>(),
  { length: 6, disabled: false, error: false }
)

const emit = defineEmits<{ complete: [pin: string] }>()

const pin = ref('')

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'empty', '0', 'back'] as const

function press(key: string) {
  if (props.disabled) return
  if (key === 'back') {
    pin.value = pin.value.slice(0, -1)
    return
  }
  if (key === 'empty' || pin.value.length >= props.length) return
  pin.value += key
  if (pin.value.length === props.length) {
    const value = pin.value
    setTimeout(() => emit('complete', value), 60)
  }
}

function reset() {
  pin.value = ''
}

watch(
  () => props.error,
  (value) => {
    if (value) reset()
  }
)

defineExpose({ reset, value: pin })
</script>

<template>
  <div class="flex flex-col items-center">
    <div class="mb-8 flex items-center gap-3.5" aria-label="PIN">
      <span
        v-for="index in props.length"
        :key="index"
        class="size-3.5 rounded-full border transition-colors"
        :class="
          index <= pin.length
            ? 'border-ink bg-ink'
            : 'border-hairline bg-transparent'
        "
      />
    </div>

    <div class="grid w-full max-w-[20rem] grid-cols-3 gap-3">
      <template v-for="key in keys" :key="key">
        <span v-if="key === 'empty'" />
        <button
          v-else
          type="button"
          :disabled="props.disabled"
          class="grid h-[3.75rem] place-items-center rounded-full text-[22px] font-medium transition-colors select-none hover:bg-raised active:bg-raised disabled:opacity-40"
          :aria-label="key === 'back' ? 'Hapus' : key"
          @click="press(key)"
        >
          <Delete v-if="key === 'back'" class="size-6 text-muted-foreground" />
          <span v-else class="font-tabular">{{ key }}</span>
        </button>
      </template>
    </div>
  </div>
</template>
