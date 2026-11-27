<script setup lang="ts">
import { ArrowRight, Upload } from '@lucide/vue'

definePageMeta({ layout: 'plain' })

const {
  status,
  step,
  busy,
  payload,
  label,
  scanError,
  showPaste,
  parsed,
  valid,
  steps,
  profiles,
  refreshStatus,
  init,
  uploadImage,
  useDemo,
  next,
  skipAll,
  openAccess,
  battery,
} = useOnboarding()

onMounted(init)
</script>

<template>
  <div class="safe-top flex min-h-dvh flex-col">
    <header class="flex items-center justify-between px-5 pt-4">
      <div class="flex items-center gap-2.5">
        <AppLogo :size="30" />
        <span class="text-[14px] font-semibold tracking-tight">SoundQR</span>
      </div>
      <button
        type="button"
        class="text-[12px] font-medium text-muted-foreground hover:text-foreground"
        @click="skipAll"
      >
        Lewati
      </button>
    </header>

    <div class="mt-5 px-5">
      <div class="flex gap-1.5">
        <span
          v-for="(item, index) in steps"
          :key="item.title"
          class="h-1 flex-1 rounded-full transition-colors"
          :class="index <= step ? 'bg-brand' : 'bg-hairline'"
        />
      </div>
      <div class="mt-2 flex items-center justify-between">
        <p class="micro-label">{{ steps[step]?.title }}</p>
        <p class="text-[10.5px] font-medium text-muted-foreground">
          {{ step + 1 }} / {{ steps.length }}
        </p>
      </div>
    </div>

    <div class="flex-1 px-5 pb-4">
      <Transition
        mode="out-in"
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        leave-active-class="transition duration-100 ease-out"
        leave-to-class="opacity-0"
      >
        <div :key="step">
          <OnboardingIntro v-if="step === 0" />

          <OnboardingNotifications
            v-else-if="step === 1"
            :status="status"
            @access="openAccess"
            @refresh="refreshStatus"
            @battery="battery"
          />

          <OnboardingQris
            v-else
            v-model:payload="payload"
            v-model:label="label"
            v-model:show-paste="showPaste"
            :parsed="parsed"
            :valid="valid"
            :scan-error="scanError"
            :profiles="profiles"
            :busy="busy"
            @upload="uploadImage"
            @demo="useDemo"
          />
        </div>
      </Transition>
    </div>

    <footer
      class="safe-bottom sticky bottom-0 border-t border-hairline bg-paper/95 px-5 py-3.5 backdrop-blur"
    >
      <Button class="w-full" size="lg" :disabled="busy" @click="next">
        <template v-if="step === 2">
          <Upload v-if="valid" class="size-4" />
          {{ valid ? 'Simpan & mulai' : profiles.length ? 'Lanjut ke kasir' : 'Mulai tanpa QRIS' }}
        </template>
        <template v-else>
          Lanjut
          <ArrowRight class="size-4" />
        </template>
      </Button>
      <p
        v-if="step === 1 && !status.listenerEnabled"
        class="mt-2 text-center text-[11px] text-muted-foreground"
      >
        Kamu bisa mengaktifkan nanti di Setelan → Notifikasi.
      </p>
    </footer>
  </div>
</template>
