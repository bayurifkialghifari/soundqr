<script setup lang="ts">
import { ChevronDown, ExternalLink, ShieldCheck, WifiOff } from '@lucide/vue'
import { appVersion, changelog } from '~/lib/changelog'

const { status } = useApp()

const licenses = [
  { name: 'qris-dinamis', note: 'MIT · port konversi QRIS statis → dinamis' },
  { name: 'jsQR', note: 'Apache-2.0 · pembacaan QR dari gambar' },
  { name: 'qrcode', note: 'MIT · pembuatan kode QR' },
  { name: 'Piper + sherpa-onnx', note: 'MIT / Apache-2.0 · suara neural offline (opsional)' },
  { name: 'Capacitor & Nuxt', note: 'MIT · kerangka aplikasi' },
]

const facts = [
  { label: 'Aplikasi', value: 'SoundQR' },
  { label: 'Versi', value: appVersion },
  { label: 'Paket', value: 'com.karuhundeveloper.soundqr' },
  { label: 'Platform', value: status.value.platform === 'android' ? 'Android' : 'Web' },
]
</script>

<template>
  <div>
    <AppHeader
      title="Tentang SoundQR"
      eyebrow="Lainnya"
      subtitle="Soundbox QRIS yang bekerja tanpa internet."
      back="/setelan"
      sticky
    />

    <div class="space-y-6 px-5 pt-3 pb-6">
      <section
        class="flex flex-col items-center rounded-card bg-surface px-5 py-7 text-center shadow-card"
      >
        <AppLogo :size="58" />
        <h2 class="mt-3 text-[20px] font-semibold tracking-tight">SoundQR</h2>
        <p class="mt-1 text-[11.5px] text-muted-foreground">Karuhun Developer · 2026</p>
      </section>

      <section class="overflow-hidden rounded-card bg-surface shadow-card">
        <dl class="divide-y divide-hairline">
          <div
            v-for="fact in facts"
            :key="fact.label"
            class="flex items-center justify-between px-4 py-2.5"
          >
            <dt class="text-[12px] text-muted-foreground">{{ fact.label }}</dt>
            <dd class="font-mono text-[11.5px] font-medium">{{ fact.value }}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 class="micro-label mb-1.5 px-1">Riwayat versi</h2>
        <div class="space-y-2.5">
          <details
            v-for="(entry, index) in changelog"
            :key="entry.version"
            class="group overflow-hidden rounded-card bg-surface shadow-card"
            :open="index === 0"
          >
            <summary
              class="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden"
            >
              <span class="flex items-center gap-2">
                <span
                  class="rounded-full bg-brand-soft px-2 py-0.5 font-mono text-[10.5px] font-semibold text-brand"
                >
                  v{{ entry.version }}
                </span>
                <span class="text-[11.5px] text-muted-foreground">{{ entry.date }}</span>
              </span>
              <ChevronDown
                class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
              />
            </summary>

            <div class="space-y-3 border-t border-hairline px-4 py-3">
              <div v-for="section in entry.sections" :key="section.title">
                <p class="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  {{ section.title }}
                </p>
                <ul class="mt-1.5 space-y-1.5">
                  <li
                    v-for="item in section.items"
                    :key="item"
                    class="flex gap-2 text-[12px] leading-5"
                  >
                    <span class="mt-[7px] size-1 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                    <span>{{ item }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </details>
        </div>
      </section>

      <div class="space-y-2.5">
        <section class="rounded-card bg-surface p-4 shadow-card">
          <div class="flex items-center gap-2">
            <WifiOff class="size-4 text-paid" />
            <h3 class="text-[13px] font-semibold">Tanpa jaringan</h3>
          </div>
          <p class="mt-1.5 text-[12px] leading-5 text-muted-foreground">
            APK rilis tidak meminta izin INTERNET. Notifikasi dibaca dari sistem, QRIS dibuat lokal,
            dan suara diputar dari model di perangkat.
          </p>
        </section>

        <section class="rounded-card bg-surface p-4 shadow-card">
          <div class="flex items-center gap-2">
            <ShieldCheck class="size-4 text-paid" />
            <h3 class="text-[13px] font-semibold">Data tetap di perangkat</h3>
          </div>
          <p class="mt-1.5 text-[12px] leading-5 text-muted-foreground">
            Tidak ada akun, telemetri, atau sinkronisasi. Cadangan hanya keluar saat kamu memilih
            ekspor.
          </p>
        </section>
      </div>

      <section>
        <h2 class="micro-label mb-1.5 px-1">Catatan penting</h2>
        <div
          class="rounded-card border border-review/30 bg-review-soft/70 p-4 text-[12px] leading-5 text-review"
        >
          <p>
            QRIS dinamis adalah alat bantu menagih, bukan bukti pembayaran. Status lunas berasal
            dari notifikasi aplikasi pembayaran. Sebagian akuirer dapat menolak QRIS yang nominalnya
            diubah; uji dengan nominal kecil sebelum dipakai jualan.
          </p>
          <p class="mt-2">
            Akses notifikasi Android harus diaktifkan manual. Beberapa produsen ponsel mematikan
            layanan latar belakang; kecualikan SoundQR dari optimasi baterai.
          </p>
        </div>
      </section>

      <section>
        <h2 class="micro-label mb-1.5 px-1">Lisensi & kredit</h2>
        <div class="overflow-hidden rounded-card bg-surface shadow-card">
          <div class="divide-y divide-hairline">
            <div v-for="item in licenses" :key="item.name" class="px-4 py-2.5">
              <p class="text-[12.5px] font-medium">{{ item.name }}</p>
              <p class="mt-0.5 text-[10.5px] text-muted-foreground">{{ item.note }}</p>
            </div>
          </div>
        </div>
      </section>

      <div class="flex items-start gap-2 px-1 text-[11px] leading-4 text-muted-foreground">
        <ExternalLink class="mt-px size-3.5 shrink-0" />
        <p>
          Proyek referensi: verssache/qris-dinamis (MIT) dan
          karuhun-developer/android-notification-forwarder. Terima kasih untuk komunitas open
          source Indonesia.
        </p>
      </div>
    </div>
  </div>
</template>
