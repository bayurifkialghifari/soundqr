<script setup lang="ts">
import { Check, Clock, Copy, Share2, X } from '@lucide/vue'
import { toast } from 'vue-sonner'
import QrCanvas from '~/components/molecules/QrCanvas.vue'
import { getCharge } from '~/lib/db/repo'
import { isAndroid, SoundQrNative } from '~/lib/native'
import { parseQris } from '~/lib/qris/parse'
import { shareImageDataUrl } from '~/lib/share'
import type { QrisCharge } from '~/lib/types'

definePageMeta({ layout: 'plain' })

const route = useRoute()
const charge = ref<QrisCharge | null>(null)
const loading = ref(true)
const now = ref(Date.now())
const qrCanvas = ref<InstanceType<typeof QrCanvas> | null>(null)

let tick: ReturnType<typeof setInterval> | null = null

const parsed = computed(() => (charge.value ? parseQris(charge.value.payloadDynamic) : null))

const remaining = computed(() => {
  if (!charge.value?.expiresAt) return null
  return Math.max(0, Math.floor((charge.value.expiresAt - now.value) / 1000))
})

const remainingLabel = computed(() => {
  if (remaining.value == null) return 'Tanpa batas waktu'
  if (remaining.value === 0) return 'Kedaluwarsa'
  const minutes = Math.floor(remaining.value / 60)
  const seconds = remaining.value % 60
  return `${minutes}:${String(seconds).padStart(2, '0')} tersisa`
})

const expired = computed(() => remaining.value === 0)

onMounted(async () => {
  const id = String(route.params.id ?? '')
  charge.value = await getCharge(id)
  loading.value = false
  tick = setInterval(() => (now.value = Date.now()), 1000)

  if (isAndroid()) {
    try {
      const { KeepAwake } = await import('@capacitor-community/keep-awake')
      await KeepAwake.keepAwake()
    } catch {
      // Keep-awake is optional.
    }
    try {
      await SoundQrNative.setBrightness({ value: 1 })
    } catch {
      // Brightness override is optional.
    }
  }
})

onBeforeUnmount(() => {
  if (tick) clearInterval(tick)
  void (async () => {
    if (!isAndroid()) return
    try {
      const { KeepAwake } = await import('@capacitor-community/keep-awake')
      await KeepAwake.allowSleep()
    } catch {
      // Ignore.
    }
    try {
      await SoundQrNative.setBrightness({ value: -1 })
    } catch {
      // Ignore.
    }
  })()
})

async function shareQr() {
  const dataUrl = qrCanvas.value?.toDataUrl()
  if (!dataUrl) return
  const result = await shareImageDataUrl(dataUrl, `qris-${charge.value?.amount ?? 0}.png`)
  if (result === 'download') toast.success('Gambar QR diunduh')
  if (result === 'failed') toast.error('Gagal membagikan QR.')
}

async function copyPayload() {
  if (!charge.value) return
  try {
    await navigator.clipboard.writeText(charge.value.payloadDynamic)
    toast.success('Kode QRIS disalin')
  } catch {
    toast.error('Gagal menyalin.')
  }
}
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
        <p class="micro-label">Nominal pembayaran</p>
        <Money :amount="charge.amount" size="display" class="mt-1" />
        <p class="mt-1.5 text-[13px] font-medium">
          {{ parsed?.merchantName || 'Merchant QRIS' }}
        </p>
        <p class="text-[11.5px] text-muted-foreground">
          {{ parsed?.merchantCity || '' }}
        </p>
      </div>

      <div class="mt-5 w-full max-w-[320px] rounded-card border border-hairline bg-surface-strong p-4">
        <QrCanvas
          ref="qrCanvas"
          :payload="charge.payloadDynamic"
          caption=""
        />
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
