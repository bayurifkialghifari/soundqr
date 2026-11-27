<script setup lang="ts">
const {
  settings,
  status,
  reviewCount,
  primary,
  profiles,
  hasPin,
  isUnlocked,
  themes,
  setTheme,
  init,
  openAccess,
  lockNow,
} = useSettingsHome()

onMounted(init)
</script>

<template>
  <div>
    <SettingsHero :primary="primary" :status="status" @access="openAccess" />

    <div class="mt-4 space-y-6 px-5">
      <BentoGrid>
        <ThemePicker :theme="settings.theme" :themes="themes" @select="setTheme" />
        <SettingsSecurityCard :has-pin="hasPin" :is-unlocked="isUnlocked" @lock="lockNow" />
      </BentoGrid>

      <SettingsMenu
        :settings="settings"
        :status="status"
        :profiles-count="profiles.length"
        :review-count="reviewCount"
      />

      <div class="pb-3 text-center">
        <p class="text-[10.5px] tracking-[0.12em] text-muted-foreground uppercase">Offline by design</p>
        <p class="mt-1 text-[10.5px] text-muted-foreground">SoundQR 0.1.0 · Karuhun Developer</p>
      </div>
    </div>
  </div>
</template>
