<script setup lang="ts">
import { App } from '@capacitor/app'
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'
import { isAndroid, rebindListener } from '~/lib/native'

const { boot, refreshStatus, status } = useApp()
const { start: startSpool, drain: drainSpool } = useSpool()
const { watchSystemTheme } = useTheme()
const { hasPin, isUnlocked, ensureLoaded, lock } = useSecurity()

const router = useRouter()
const ready = ref(false)
let removeStateListener: (() => void) | null = null

async function suspend() {
  if (hasPin.value) {
    lock()
    return
  }
  await ensureLoaded()
  if (hasPin.value) lock()
}

async function resume() {
  await ensureLoaded()

  if (hasPin.value && !isUnlocked.value) {
    const current = router.currentRoute.value
    if (current.path !== '/kunci') {
      await navigateTo({ path: '/kunci', query: { next: current.fullPath } })
    }
    return
  }

  await refreshStatus()
  if (status.value.listenerEnabled && !status.value.serviceConnected) {
    await rebindListener()
    await refreshStatus()
  }
  await drainSpool()
}

onMounted(async () => {
  try {
    await boot()
  } finally {
    ready.value = true
  }
  watchSystemTheme()
  startSpool()

  if (!isAndroid()) return

  const listener = await App.addListener('appStateChange', ({ isActive }) => {
    if (!isActive) {
      void suspend()
      return
    }
    void resume()
  })

  removeStateListener = () => {
    void listener.remove()
  }
})

onBeforeUnmount(() => {
  removeStateListener?.()
  removeStateListener = null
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
    <BatteryAccessSheet v-if="ready" />
  </div>
</template>
