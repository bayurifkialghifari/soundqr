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

const { show: showBattery } = useBatteryAccess()

onMounted(init)
</script>

<template>
  <div>
    <SettingsHero :primary="primary" :status="status" @access="openAccess" />

    <div class="mt-4 space-y-6 px-5 md:px-8">
      <div
        class="md:grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-start md:gap-6"
      >
        <BentoGrid>
          <ThemePicker :theme="settings.theme" :themes="themes" @select="setTheme" />
          <SettingsSecurityCard :has-pin="hasPin" :is-unlocked="isUnlocked" @lock="lockNow" />
        </BentoGrid>

        <div class="mt-6 space-y-6 md:mt-0">
          <SettingsMenu
            :settings="settings"
            :status="status"
            :profiles-count="profiles.length"
            :review-count="reviewCount"
            @access="openAccess"
            @battery="showBattery"
          />
        </div>
      </div>
    </div>
  </div>
</template>
