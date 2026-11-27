<script setup lang="ts">
import { ShieldCheck, WifiOff } from '@lucide/vue'
import { appVersion, releases } from '~/lib/releases'

const { status } = useApp()

const platform = computed(() => (status.value.platform === 'android' ? 'Android' : 'Web'))
</script>

<template>
  <div>
    <SubpageHero
      eyebrow="Lainnya"
      title="Tentang SoundQR"
      subtitle="Soundbox QRIS yang bekerja tanpa internet."
      back="/setelan"
    />

    <div class="relative -mt-10 px-5 pb-8 md:mt-0 md:px-8">
      <div
        class="space-y-5 md:grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-5 md:space-y-0"
      >
        <div class="space-y-5">
          <section class="rounded-card bg-surface p-5 shadow-float">
            <div class="flex items-start gap-4">
              <AppLogo :size="56" />
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h2 class="text-[20px] leading-tight font-semibold tracking-tight">SoundQR</h2>
                  <span
                    class="rounded-full bg-brand-soft px-2 py-0.5 font-mono text-[10.5px] font-semibold text-brand"
                  >
                    v{{ appVersion }}
                  </span>
                </div>
                <p class="mt-1 text-[11.5px] text-muted-foreground">Karuhun Developer · 2026</p>
              </div>
            </div>

            <dl class="mt-4 space-y-1.5 border-t border-hairline pt-3.5">
              <div class="flex items-center justify-between gap-3">
                <dt class="text-[11px] text-muted-foreground">Paket</dt>
                <dd class="truncate font-mono text-[10.5px] text-muted-foreground">
                  com.karuhundeveloper.soundqr
                </dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-[11px] text-muted-foreground">Platform</dt>
                <dd class="text-[11px] font-medium">{{ platform }}</dd>
              </div>
            </dl>
          </section>

          <section class="rounded-card bg-surface p-4 shadow-card">
            <div class="flex items-center gap-2.5">
              <span class="grid size-8 place-items-center rounded-lg bg-paid-soft text-paid">
                <WifiOff class="size-4" />
              </span>
              <h3 class="text-[13px] font-semibold">Tanpa jaringan</h3>
            </div>
            <p class="mt-2 text-[12px] leading-5 text-muted-foreground">
              APK rilis tidak meminta izin INTERNET. Notifikasi dibaca dari sistem, QRIS dibuat
              lokal, dan suara diputar dari model di perangkat.
            </p>
          </section>

          <section class="rounded-card bg-surface p-4 shadow-card">
            <div class="flex items-center gap-2.5">
              <span class="grid size-8 place-items-center rounded-lg bg-blue-soft text-blue">
                <ShieldCheck class="size-4" />
              </span>
              <h3 class="text-[13px] font-semibold">Data tetap di perangkat</h3>
            </div>
            <p class="mt-2 text-[12px] leading-5 text-muted-foreground">
              Tidak ada akun, telemetri, atau sinkronisasi. Cadangan hanya keluar saat kamu memilih
              ekspor.
            </p>
          </section>
        </div>

        <section>
          <h2 class="micro-label mb-1.5 px-1">Riwayat versi</h2>
          <div class="space-y-2.5">
            <article
              v-for="(release, index) in releases"
              :key="release.version"
              class="rounded-card bg-surface p-4 shadow-card"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span
                    class="rounded-full bg-brand-soft px-2 py-0.5 font-mono text-[10.5px] font-semibold text-brand"
                  >
                    v{{ release.version }}
                  </span>
                  <span
                    v-if="index === 0"
                    class="rounded-full bg-paid-soft px-2 py-0.5 text-[10px] font-semibold text-paid"
                  >
                    Terbaru
                  </span>
                </div>
                <span class="text-[10.5px] text-muted-foreground">{{ release.date }}</span>
              </div>

              <h3 class="mt-2.5 text-[13.5px] font-semibold">{{ release.title }}</h3>
              <ul class="mt-2 space-y-1.5">
                <li
                  v-for="item in release.highlights"
                  :key="item"
                  class="flex gap-2 text-[12px] leading-5 text-muted-foreground"
                >
                  <span class="mt-[7px] size-1 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </article>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
