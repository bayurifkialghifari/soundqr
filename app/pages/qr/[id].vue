<script setup lang="ts">
import { ArrowLeft, Check, Copy, Download, RefreshCw, Share2 } from '@lucide/vue'
import QrCanvas from '~/components/molecules/QrCanvas.vue'

definePageMeta({ layout: 'plain' })

const {
  charge,
  loading,
  qrCanvas,
  mode,
  payload,
  merchantName,
  merchantCity,
  nmid,
  remainingSeconds,
  remainingClock,
  expired,
  init,
  dispose,
  switchTo,
  renew,
  saveQr,
  shareQr,
  copyPayload,
  cancel,
} = useQrScreen()

onMounted(init)
onBeforeUnmount(dispose)
</script>

<template>
  <div class="safe-top flex min-h-dvh flex-col bg-background">
    <div class="mx-auto flex w-full max-w-lg flex-1 flex-col">
      <header class="flex items-center gap-3 px-5 pt-4">
        <button
          type="button"
          class="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-ink shadow-card"
          aria-label="Kembali"
          @click="navigateTo('/kasir')"
        >
          <ArrowLeft class="size-4" />
        </button>
        <div class="min-w-0">
          <p class="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            QRIS
          </p>
          <h1 class="truncate text-[16px] leading-tight font-semibold">
            {{ mode === 'dynamic' ? 'Pakai nominal' : 'Lihat QRIS' }}
          </h1>
        </div>
      </header>

      <div class="mt-4 px-5">
        <div class="grid grid-cols-2 gap-1 rounded-xl bg-surface-strong p-1">
          <button
            type="button"
            class="rounded-lg py-2 text-[12px] font-semibold transition-colors"
            :class="mode === 'dynamic' ? 'bg-cta text-white shadow-card' : 'text-muted-foreground'"
            @click="switchTo('dynamic')"
          >
            Pakai Nominal
          </button>
          <button
            type="button"
            class="rounded-lg py-2 text-[12px] font-semibold transition-colors"
            :class="mode === 'static' ? 'bg-cta text-white shadow-card' : 'text-muted-foreground'"
            @click="switchTo('static')"
          >
            Tunjukkan Kode
          </button>
        </div>
      </div>

      <div v-if="loading" class="grid flex-1 place-items-center">
        <span class="text-[12px] text-muted-foreground">Memuat QRIS…</span>
      </div>

      <EmptyState
        v-else-if="!payload"
        class="my-auto"
        title="QRIS tidak ditemukan"
        description="Kode ini mungkin sudah kedaluwarsa atau dibatalkan."
      >
        <Button size="sm" @click="navigateTo('/kasir')">Kembali ke kasir</Button>
      </EmptyState>

      <div
        v-else
        class="flex flex-1 flex-col px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
      >
        <section class="relative overflow-hidden rounded-hero bg-teal-gradient p-3.5 shadow-float">
          <span
            class="absolute -top-14 -right-10 size-40 rounded-full bg-white/10"
            aria-hidden="true"
          />
          <span
            class="absolute -bottom-16 -left-12 size-44 rounded-full bg-white/5"
            aria-hidden="true"
          />

          <div class="relative text-center text-white">
            <template v-if="charge">
              <p class="text-[10px] font-semibold tracking-[0.14em] text-white/70 uppercase">
                Nominal pembayaran
              </p>
              <Money :amount="charge.amount" size="display" class="mt-1 text-white" />
              <p class="mt-1 text-[10.5px] text-white/75">Minta pembeli scan kode ini.</p>
            </template>
            <template v-else>
              <p class="text-[10px] font-semibold tracking-[0.14em] text-white/70 uppercase">
                QRIS merchant
              </p>
              <p class="mt-1 truncate text-[15px] font-semibold">{{ merchantName }}</p>
              <p class="text-[10.5px] text-white/75">
                {{ merchantCity || 'Tunjukkan ke pembeli' }}
              </p>
            </template>
          </div>

          <div class="relative mt-3 overflow-hidden rounded-2xl bg-white p-3">
            <div class="flex items-start justify-between px-0.5">
              <div>
                <p class="text-[15px] leading-none font-extrabold tracking-tight text-[#0f172a]">
                  QRIS<span class="ml-0.5 align-super text-[7px] font-extrabold text-danger"
                    >GPN</span
                  >
                </p>
                <p class="mt-1 text-[6px] leading-none font-semibold text-[#64748b]">
                  QR Code Standar Pembayaran Nasional
                </p>
              </div>
              <span class="rounded-md bg-brand-soft px-1.5 py-0.5 text-[8px] font-bold text-brand">
                {{ mode === 'dynamic' ? 'DINAMIS' : 'STATIS' }}
              </span>
            </div>

            <div class="mt-2.5 rounded-xl bg-white p-1">
              <QrCanvas ref="qrCanvas" :payload="payload" caption="" />
            </div>

            <p class="mt-2 truncate text-center text-[11.5px] font-semibold text-[#0f172a]">
              {{ merchantName }}
            </p>
            <p class="truncate text-center font-mono text-[9px] text-[#64748b]">
              {{ nmid ? `NMID: ${nmid}` : merchantCity || 'QRIS' }}
            </p>
          </div>

          <div v-if="mode === 'dynamic'" class="relative mt-4 flex flex-col items-center">
            <p class="text-[10.5px] text-white/75">Kode QRIS berlaku selama</p>
            <div
              class="mt-2 flex size-[66px] flex-col items-center justify-center rounded-full border-[3px] border-cta bg-white text-cta"
            >
              <span class="font-tabular text-[15px] leading-none font-extrabold">
                {{ remainingClock }}
              </span>
              <span class="mt-1 text-[8px] font-medium text-muted-foreground">
                {{ remainingSeconds == null ? 'Bebas' : 'Berlaku' }}
              </span>
            </div>
            <button
              type="button"
              class="mt-2.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-white underline underline-offset-4"
              @click="renew"
            >
              <RefreshCw class="size-3.5" />
              {{ expired ? 'Buat ulang QR' : 'Perbarui QR' }}
            </button>
          </div>

          <div v-else class="relative mt-4 grid grid-cols-2 border-t border-white/20 pt-3">
            <button
              type="button"
              class="flex items-center justify-center gap-2 border-r border-white/20 text-[12px] font-semibold text-white active:opacity-70"
              @click="saveQr"
            >
              <Download class="size-4" />
              Simpan QR
            </button>
            <button
              type="button"
              class="flex items-center justify-center gap-2 text-[12px] font-semibold text-white active:opacity-70"
              @click="shareQr"
            >
              <Share2 class="size-4" />
              Bagikan QR
            </button>
          </div>
        </section>

        <button
          v-if="mode === 'dynamic'"
          type="button"
          class="mt-3 flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-muted-foreground"
          @click="copyPayload"
        >
          <Copy class="size-3.5" />
          Salin kode QRIS
        </button>

        <div class="mt-auto flex flex-col items-center gap-2 pt-5">
          <button
            v-if="mode === 'dynamic'"
            type="button"
            class="text-[11.5px] font-medium text-danger"
            @click="cancel"
          >
            Batalkan QRIS
          </button>
          <button
            type="button"
            class="flex items-center justify-center gap-1.5 text-[12px] font-medium text-muted-foreground"
            @click="navigateTo('/kasir')"
          >
            <Check class="size-3.5" />
            Selesai
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
