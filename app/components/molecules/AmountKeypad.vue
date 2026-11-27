<script setup lang="ts">
import { Delete } from '@lucide/vue'

const props = withDefaults(defineProps<{ disabled?: boolean }>(), { disabled: false })
const emit = defineEmits<{ digit: [value: string]; backspace: [] }>()

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'back'] as const

function press(key: string) {
  if (props.disabled) return
  if (key === 'back') emit('backspace')
  else emit('digit', key)
}
</script>

<template>
  <div class="grid grid-cols-3 gap-1.5">
    <button
      v-for="key in keys"
      :key="key"
      type="button"
      class="flex h-[52px] items-center justify-center rounded-lg border border-hairline bg-surface text-[19px] font-medium transition-[background-color,transform] duration-100 select-none hover:bg-raised active:scale-[0.97] active:bg-raised disabled:opacity-40"
      :aria-label="key === 'back' ? 'Hapus' : key"
      :disabled="props.disabled"
      @click="press(key)"
    >
      <Delete v-if="key === 'back'" class="size-6 text-muted-foreground" />
      <span v-else class="font-tabular">{{ key }}</span>
    </button>
  </div>
</template>
