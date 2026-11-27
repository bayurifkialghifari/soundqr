<script setup lang="ts">
import { Check, Clock, Copy, Share2, X } from '@lucide/vue'
import QrCanvas from '~/components/molecules/QrCanvas.vue'

definePageMeta({ layout: 'plain' })

const {
  charge,
  loading,
  qrCanvas,
  parsed,
  remainingLabel,
  expired,
  init,
  dispose,
  shareQr,
  copyPayload,
} = useQrScreen()

onMounted(init)
onBeforeUnmount(dispose)
</script>

<template>
  <div class="safe-top flex min-h-dvh flex-col bg-paper">
    <header class="flex items-center justify-between px-4 pt-3">
      <div class="flex items-center gap-2">
        <AppLogo :size="26" :with-sound="false" />
        <span class="text-[12.5px] font-semibold tracking-tight">SoundQR</span>
      </div>
      <button
        type="button"
        class="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-raised"
        aria-label="Tutup"
        @click="navigateTo('/kasir')"
      >
        <X class="size-5" />
      </button>
    </header>

    <div v-if="loading" class="grid flex-1 place-items-center">
      <span class="text-[12px] text-muted-foreground">Memuat QRIS…</span>
    </div>

    <EmptyState
      v-else-if="!charge"
      class="my-auto"
      title="QRIS tidak ditemukan"
      description="Kode ini mungkin sudah kedaluwarsa atau dibatalkan."
    >
      <Button size="sm" @click="navigateTo('/kasir')">Kembali ke kasir</Button>
    </EmptyState>

    <div v-else class="flex flex-1 flex-col items-center px-6 pt-4 pb-6">
      <div class="text-center">
        <TileLabel>Nominal pembayaran</TileLabel>
        <Money :amount="charge.amount" size="display" class="mt-1" />
        <p class="mt-1.5 text-[13px] font-medium">
          {{ parsed?.merchantName || 'Merchant QRIS' }}
        </p>
        <p class="text-[11.5px] text-muted-foreground">
          {{ parsed?.merchantCity || '' }}
        </p>
      </div>

      <div class="mt-5 w-full max-w-[320px] rounded-card border border-hairline bg-surface-strong p-4">
        <QrCanvas ref="qrCanvas" :payload="charge.payloadDynamic" caption="" />
      </div>

      <div
        class="mt-4 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium"
        :class="expired ? 'bg-danger-soft text-danger' : 'bg-paid-soft text-paid'"
      >
        <Clock class="size-3.5" />
        {{ remainingLabel }}
      </div>

      <p class="mt-3 max-w-[19rem] text-center text-[11.5px] leading-5 text-muted-foreground">
        Pembayaran otomatis diumumkan lewat suara. Tutup layar ini setelah selesai.
      </p>

      <div class="mt-auto grid w-full max-w-[320px] grid-cols-2 gap-2 pt-6">
        <Button variant="outline" size="sm" @click="copyPayload">
          <Copy class="size-4" />
          Salin kode
        </Button>
        <Button size="sm" @click="shareQr">
          <Share2 class="size-4" />
          Bagikan
        </Button>
      </div>

      <button
        type="button"
        class="mt-3 flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground"
        @click="navigateTo('/kasir')"
      >
        <Check class="size-3.5" />
        Selesai
      </button>
    </div>
  </div>
</template>
