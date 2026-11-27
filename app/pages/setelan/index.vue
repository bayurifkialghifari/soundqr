<script setup lang="ts">
import { Bug, ChevronRight } from '@lucide/vue'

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
      <SettingsAccountCard :primary="primary" :status="status" @access="openAccess" />

      <ThemePicker :theme="settings.theme" :themes="themes" @select="setTheme" />

      <SettingsMenu
        :settings="settings"
        :status="status"
        :profiles-count="profiles.length"
        :review-count="reviewCount"
        :has-pin="hasPin"
        :is-unlocked="isUnlocked"
        @lock="lockNow"
      />

      <div class="pb-3 text-center">
        <div class="mx-auto mb-2 flex w-fit items-center gap-2 text-[10.5px] tracking-[0.12em] text-muted-foreground uppercase">
          <ChevronRight class="size-3 rotate-90" />
          Offline by design
          <ChevronRight class="size-3 -rotate-90" />
        </div>
        <p class="text-[10.5px] text-muted-foreground">SoundQR 0.1.0 · Karuhun Developer</p>
      </div>
    </div>
  </div>
</template>
