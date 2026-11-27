<script setup lang="ts">
import { Bug } from '@lucide/vue'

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
    <AppHeader title="Setelan" eyebrow="SoundQR" subtitle="Notifikasi, suara, QRIS, dan keamanan." sticky>
      <template #actions>
        <NuxtLink
          to="/dev"
          class="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-raised"
          aria-label="Simulator"
        >
          <Bug class="size-[18px]" />
        </NuxtLink>
      </template>
    </AppHeader>

    <div class="space-y-6 px-5 pt-3">
      <BentoGrid>
        <SettingsAccountCard :primary="primary" :status="status" @access="openAccess" />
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
