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
    </div>
  </div>
</template>
