<script setup lang="ts">
import { ArrowLeft, ShieldCheck } from '@lucide/vue'
import PinPad from '~/components/molecules/PinPad.vue'

definePageMeta({ layout: 'plain' })

const route = useRoute()
const { hasPin, isUnlocked, ensureLoaded, verifyPin, lockedUntil } = useSecurity()
const pinPad = ref<InstanceType<typeof PinPad> | null>(null)

const error = ref<string | null>(null)
const busy = ref(false)
const countdown = ref(0)

let timer: ReturnType<typeof setInterval> | null = null

const waiting = computed(() => countdown.value > 0)

onMounted(async () => {
  await ensureLoaded()
  if (!hasPin.value) {
    await navigateTo('/kasir', { replace: true })
    return
  }
  if (isUnlocked.value) {
    await navigateTo((route.query.next as string) || '/setelan', { replace: true })
  }
  timer = setInterval(() => {
    countdown.value = Math.max(0, Math.ceil((lockedUntil.value - Date.now()) / 1000))
  }, 250)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

async function onComplete(pin: string) {
  if (busy.value) return
  busy.value = true
  error.value = null

  const result = await verifyPin(pin)
  busy.value = false

  if (result.ok) {
    await navigateTo((route.query.next as string) || '/setelan', { replace: true })
    return
  }

  error.value = result.message ?? 'PIN salah.'
  pinPad.value?.reset()
  if (result.waitMs) countdown.value = Math.ceil(result.waitMs / 1000)
}
</script>

<template>
  <div class="safe-top flex min-h-dvh flex-col px-6">
    <div class="flex items-center pt-4">
      <button
        type="button"
        class="-ml-2 grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-raised"
        aria-label="Kembali ke kasir"
        @click="navigateTo('/kasir')"
      >
        <ArrowLeft class="size-5" />
      </button>
    </div>

    <div class="flex flex-1 flex-col items-center justify-center pb-10">
      <div class="mb-4 grid size-12 place-items-center rounded-full border border-hairline bg-surface">
        <ShieldCheck class="size-5 text-paid" />
      </div>
      <h1 class="text-[20px] font-semibold tracking-tight">Masukkan PIN</h1>
      <p class="mt-1 text-[12.5px] text-muted-foreground">PIN hanya mengunci halaman setelan.</p>

      <p
        class="mt-3 h-5 text-[12px] font-medium"
        :class="error ? 'text-danger' : 'text-muted-foreground'"
        role="alert"
      >
        <template v-if="waiting">Coba lagi dalam {{ countdown }} detik.</template>
        <template v-else>{{ error ?? '' }}</template>
      </p>

      <div class="mt-4 w-full max-w-[19rem]">
        <PinPad
          ref="pinPad"
          :disabled="busy || waiting"
          :error="Boolean(error)"
          @complete="onComplete"
        />
      </div>
    </div>
  </div>
</template>
