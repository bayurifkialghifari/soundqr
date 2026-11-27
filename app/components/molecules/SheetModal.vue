<script setup lang="ts">
import { X } from '@lucide/vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
    description?: string
    dismissible?: boolean
  }>(),
  { dismissible: true }
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

function close() {
  if (!props.dismissible) return
  emit('update:modelValue', false)
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

watch(
  () => props.modelValue,
  (open) => {
    if (typeof document === 'undefined') return
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) window.addEventListener('keydown', onKey)
    else window.removeEventListener('keydown', onKey)
  }
)

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-150"
      leave-active-class="transition-opacity duration-100"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div v-if="props.modelValue" class="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
        <div class="absolute inset-0 bg-black/35 backdrop-blur-[2px]" @click="close" />
        <Transition
          appear
          enter-active-class="transition-transform duration-200 ease-out"
          leave-active-class="transition-transform duration-150 ease-in"
          enter-from-class="translate-y-6 sm:translate-y-0 sm:scale-95"
          leave-to-class="translate-y-6 sm:translate-y-0 sm:scale-95"
        >
          <div
            role="dialog"
            aria-modal="true"
            :aria-label="props.title"
            class="relative z-10 max-h-[88dvh] w-full max-w-[29rem] overflow-y-auto rounded-t-2xl border border-hairline bg-paper pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl"
          >
            <div class="sticky top-0 z-10 flex items-start gap-3 border-b border-hairline bg-paper/95 px-5 py-3.5 backdrop-blur">
              <div class="min-w-0 flex-1">
                <h2 v-if="props.title" class="text-[15px] font-semibold tracking-tight">{{ props.title }}</h2>
                <p v-if="props.description" class="mt-0.5 text-[12px] leading-5 text-muted-foreground">
                  {{ props.description }}
                </p>
              </div>
              <button
                v-if="props.dismissible"
                type="button"
                class="-mr-1.5 grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-raised"
                aria-label="Tutup"
                @click="close"
              >
                <X class="size-4" />
              </button>
            </div>
            <div class="px-5 py-4">
              <slot />
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
