<script setup lang="ts">
definePageMeta({ layout: 'plain' })

const { settings } = useApp()
const { profiles, refresh } = useQris()

const leaving = ref(false)

onMounted(async () => {
  await refresh()
  setTimeout(() => {
    if (leaving.value) return
    leaving.value = true
    const needsOnboarding = !settings.value.onboardingDone && profiles.value.length === 0
    navigateTo(needsOnboarding ? '/onboarding' : '/kasir', { replace: true })
  }, 900)
})
</script>

<template>
  <div class="flex min-h-dvh flex-col items-center justify-center px-8">
    <div class="flex flex-col items-center text-center">
      <AppLogo :size="76" />
      <h1 class="mt-5 text-[30px] font-semibold tracking-tight">SoundQR</h1>
      <p class="mt-1.5 text-[13px] text-muted-foreground">Soundbox QRIS, tanpa internet.</p>
      <div class="soundwave mt-8">
        <span class="soundbar" />
        <span class="soundbar" />
        <span class="soundbar" />
      </div>
    </div>
    <p class="absolute bottom-10 text-[10.5px] tracking-[0.14em] text-muted-foreground uppercase">
      Karuhun Developer
    </p>
  </div>
</template>
