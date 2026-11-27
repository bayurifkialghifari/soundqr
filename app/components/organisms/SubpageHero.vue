<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    eyebrow?: string
    back?: boolean | string
  }>(),
  { back: true }
)

const router = useRouter()

function goBack() {
  if (typeof props.back === 'string') {
    void navigateTo(props.back)
    return
  }
  if (window.history.length > 1) router.back()
  else void navigateTo('/setelan')
}
</script>

<template>
  <section
    class="relative overflow-hidden bg-brand-gradient px-5 pt-[calc(0.8rem+env(safe-area-inset-top))] pb-14 md:px-8 md:pb-8"
  >
    <span class="absolute -top-16 -right-12 size-52 rounded-full bg-white/10" aria-hidden="true" />
    <span class="absolute -bottom-24 -left-16 size-56 rounded-full bg-white/5" aria-hidden="true" />

    <header class="relative flex items-start gap-3">
      <button
        v-if="back"
        type="button"
        class="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        aria-label="Kembali"
        @click="goBack"
      >
        <ArrowLeft class="size-4" />
      </button>

      <div class="min-w-0 flex-1">
        <p v-if="eyebrow" class="text-[9.5px] font-semibold tracking-[0.16em] text-white/60 uppercase">
          {{ eyebrow }}
        </p>
        <h1 class="mt-0.5 text-[22px] leading-tight font-semibold tracking-tight text-white">
          {{ title }}
        </h1>
        <p v-if="subtitle" class="mt-1 text-[12px] leading-5 text-white/70">
          {{ subtitle }}
        </p>
      </div>

      <div v-if="$slots.actions" class="flex shrink-0 items-center gap-1">
        <slot name="actions" />
      </div>
    </header>
  </section>
</template>
