<script setup lang="ts">
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'

const { boot } = useApp()
const { start: startSpool } = useSpool()
const { watchSystemTheme } = useTheme()

const ready = ref(false)

onMounted(async () => {
  try {
    await boot()
  } finally {
    ready.value = true
  }
  watchSystemTheme()
  startSpool()
})
</script>

<template>
  <div class="app-frame">
    <NuxtLayout>
      <NuxtPage v-if="ready" />
      <div v-else class="grid min-h-dvh place-items-center">
        <div class="flex flex-col items-center gap-4">
          <AppLogo :size="56" />
          <div class="soundwave" aria-label="Memuat">
            <span class="soundbar" />
            <span class="soundbar" />
            <span class="soundbar" />
          </div>
        </div>
      </div>
    </NuxtLayout>
    <Toaster
      position="top-center"
      :duration="2800"
      :toast-options="{ class: 'font-sans text-[13px]' }"
    />
  </div>
</template>
