<script setup lang="ts">
import { App } from '@capacitor/app'
import { ArrowLeft, ArrowRight, Upload } from '@lucide/vue'
import { isAndroid } from '~/lib/native'

definePageMeta({ layout: 'plain' })

const {
  status,
  step,
  busy,
  accessRequested,
  fromSettings,
  payload,
  label,
  merchantName,
  merchantCity,
  scanError,
  parsed,
  valid,
  steps,
  profiles,
  init,
  uploadImage,
  next,
  back,
  skipAll,
  openAccess,
  checkAccess,
  battery,
} = useOnboarding()

let removeBackListener: (() => void) | null = null

onMounted(async () => {
  await init()

  if (!isAndroid()) return

  const listener = await App.addListener('backButton', () => {
    if (step.value > 0) {
      back()
      return
    }
    if (fromSettings.value) {
      void navigateTo('/setelan')
      return
    }
    void App.exitApp()
  })

  removeBackListener = () => {
    void listener.remove()
  }
})

onBeforeUnmount(() => {
  removeBackListener?.()
  removeBackListener = null
})
</script>

<template>
  <div class="safe-top flex min-h-dvh flex-col bg-brand-gradient">
    <div class="mx-auto flex w-full max-w-xl flex-1 flex-col">
      <header class="flex items-center justify-between gap-3 px-5 pt-4 pb-2">
        <button
          v-if="step > 0 || fromSettings"
          type="button"
          class="grid size-9 place-items-center rounded-full bg-white/15 text-hero-foreground"
          aria-label="Kembali"
          @click="step > 0 ? back() : navigateTo('/setelan')"
        >
          <ArrowLeft class="size-4" />
        </button>
        <div v-else class="flex size-9 items-center">
          <AppLogo :size="28" />
        </div>

        <div class="flex items-center justify-center gap-1.5">
          <span
            v-for="(item, index) in steps"
            :key="item.title"
            class="h-1.5 rounded-full transition-all duration-200"
            :class="index === step ? 'w-5 bg-cta' : 'w-1.5 bg-white/35'"
          />
        </div>

        <button
          type="button"
          class="text-[12px] font-medium text-hero-foreground/75 hover:text-hero-foreground"
          @click="skipAll"
        >
          Lewati
        </button>
      </header>

      <Transition
        mode="out-in"
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        leave-active-class="transition duration-100 ease-out"
        leave-to-class="opacity-0"
      >
        <OnboardingStep :key="step">
          <template #hero>
            <OnboardingArt v-if="step === 0" name="sound" class="w-[228px] max-w-full" />
            <OnboardingArt
              v-else-if="step === 1"
              name="notifications"
              class="w-[228px] max-w-full"
            />
            <OnboardingArt v-else name="qris" class="w-[228px] max-w-full" />
          </template>

          <OnboardingIntro v-if="step === 0" />

          <OnboardingNotifications
            v-else-if="step === 1"
            :status="status"
            @battery="battery"
            @access="openAccess"
          />

          <OnboardingQris
            v-else
            v-model:payload="payload"
            v-model:label="label"
            v-model:merchant-name="merchantName"
            v-model:merchant-city="merchantCity"
            :parsed="parsed"
            :valid="valid"
            :scan-error="scanError"
            :busy="busy"
            @upload="uploadImage"
          />

          <template #footer>
            <template v-if="step === 1 && !status.listenerEnabled">
              <Button class="h-12 w-full rounded-xl text-[15px]" @click="openAccess">
                Buka setelan notifikasi
              </Button>
              <button
                type="button"
                class="mt-2 w-full text-center text-[12px] font-semibold text-brand"
                @click="checkAccess"
              >
                {{ accessRequested ? 'Sudah diizinkan? Cek status' : 'Cek status akses' }}
              </button>
              <button
                type="button"
                class="mt-2 w-full text-center text-[11.5px] text-muted-foreground underline underline-offset-4"
                @click="next"
              >
                Lanjut tanpa mengaktifkan
              </button>
            </template>

            <Button
              v-else
              class="h-12 w-full rounded-xl text-[15px]"
              :disabled="busy"
              @click="next"
            >
              <template v-if="step === 2">
                <Upload v-if="valid" class="size-4" />
                {{
                  valid ? 'Simpan & mulai' : profiles.length ? 'Lanjut ke kasir' : 'Mulai tanpa QRIS'
                }}
              </template>
              <template v-else>
                Lanjut
                <ArrowRight class="size-4" />
              </template>
            </Button>
          </template>
        </OnboardingStep>
      </Transition>
    </div>
  </div>
</template>
