<script setup lang="ts">
import type { PinMode } from '~/composables/useSecuritySettings'

defineProps<{
  mode: PinMode
  stageTitle: string
  stageHint: string
  error: string | null
  busy: boolean
  pinKey: number
}>()

const open = defineModel<boolean>({ default: false })

const emit = defineEmits<{ complete: [pin: string] }>()
</script>

<template>
  <SheetModal
    v-model="open"
    :title="mode === 'disable' ? 'Matikan PIN' : mode === 'change' ? 'Ubah PIN' : 'Aktifkan PIN'"
    :description="stageHint"
    :dismissible="!busy"
  >
    <div class="flex flex-col items-center">
      <p class="mb-5 text-center text-[13px] font-medium">{{ stageTitle }}</p>
      <PinPad :key="pinKey" :disabled="busy" :error="Boolean(error)" @complete="emit('complete', $event)" />
      <p class="mt-4 h-5 text-center text-[12px] font-medium text-danger" role="alert">
        {{ error ?? '' }}
      </p>
    </div>
  </SheetModal>
</template>
