<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    eyebrow?: string
    back?: boolean | string
    sticky?: boolean
  }>(),
  { back: false, sticky: false }
)

const router = useRouter()

function goBack() {
  if (typeof props.back === 'string') {
    navigateTo(props.back)
    return
  }
  if (window.history.length > 1) router.back()
  else navigateTo('/setelan')
}
</script>

<template>
  <header
    class="z-20 bg-paper/95 px-5 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-md"
    :class="sticky ? 'sticky top-0 border-b border-hairline' : ''"
  >
    <div class="flex items-start gap-3">
      <button
        v-if="props.back"
        type="button"
        class="-ml-2 mt-0.5 grid size-9 shrink-0 place-items-center rounded-md text-foreground transition-colors hover:bg-raised"
        aria-label="Kembali"
        @click="goBack"
      >
        <ArrowLeft class="size-5" />
      </button>
      <div class="min-w-0 flex-1">
        <p v-if="props.eyebrow" class="micro-label mb-1">{{ props.eyebrow }}</p>
        <h1 class="text-[22px] leading-tight font-semibold tracking-tight text-balance">
          {{ props.title }}
        </h1>
        <p v-if="props.subtitle" class="mt-1 text-[13px] leading-5 text-muted-foreground">
          {{ props.subtitle }}
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
