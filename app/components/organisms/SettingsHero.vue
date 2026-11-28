<script setup lang="ts">
import { Bug } from '@lucide/vue'
import type { QrisProfile, SystemStatus } from '~/lib/types'

defineProps<{
  primary: QrisProfile | null
  status: SystemStatus
}>()

const emit = defineEmits<{ access: [] }>()
</script>

<template>
  <section class="hero-band relative overflow-hidden bg-brand-gradient px-5 md:px-8">
    <span class="absolute -top-16 -right-12 size-52 rounded-full bg-white/10" aria-hidden="true" />
    <span class="absolute -bottom-24 -left-16 size-56 rounded-full bg-white/5" aria-hidden="true" />
    <span class="absolute top-16 right-20 size-2 rounded-full bg-[#ffd166]" aria-hidden="true" />

    <header class="relative flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-start gap-2.5">
        <AppLogo :size="30" tone="paper" />
        <div class="min-w-0">
          <p class="text-[9.5px] font-semibold tracking-[0.16em] text-white/60 uppercase">
            SoundQR
          </p>
          <h1 class="mt-0.5 text-[22px] leading-tight font-semibold tracking-tight text-white">
            Setelan
          </h1>
          <p class="mt-1 text-[12px] leading-5 text-white/70">
            Notifikasi, suara, QRIS, dan keamanan.
          </p>
        </div>
      </div>

      <NuxtLink
        to="/dev"
        class="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        aria-label="Simulator"
      >
        <Bug class="size-[18px]" />
      </NuxtLink>
    </header>
  </section>

  <div class="relative -mt-10 px-5 md:px-8">
    <SettingsAccountCard :primary="primary" :status="status" @access="emit('access')" />
  </div>
</template>
