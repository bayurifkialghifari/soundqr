<script setup lang="ts">
import { Clock, Maximize2, Share2 } from '@lucide/vue'
import { toast } from 'vue-sonner'
import QrCanvas from '~/components/molecules/QrCanvas.vue'
import { shareImageDataUrl } from '~/lib/share'
import type { QrisCharge } from '~/lib/types'

const props = defineProps<{
  charge: QrisCharge | null
  remainingLabel: string
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{ cancel: [] }>()

const qrCanvas = ref<InstanceType<typeof QrCanvas> | null>(null)

async function share() {
  const dataUrl = qrCanvas.value?.toDataUrl()
  if (!dataUrl) return
  const result = await shareImageDataUrl(
    dataUrl,
    `qris-${props.charge?.amount ?? 'pembayaran'}.png`
  )
  if (result === 'download') toast.success('Gambar QR diunduh')
  if (result === 'failed') toast.error('Gagal membagikan QR.')
}
</script>

<template>
  <SheetModal
    v-model="open"
    :title="charge ? 'QRIS siap dibayar' : 'QRIS'"
    :description="charge ? 'Minta pelanggan memindai kode ini.' : undefined"
  >
    <div v-if="charge" class="flex flex-col items-center">
      <Money :amount="charge.amount" size="xl" />
      <p class="mt-1 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
        <Clock class="size-3" />
        {{ remainingLabel }}
      </p>

      <div class="mt-3 w-[228px]">
        <QrCanvas
          ref="qrCanvas"
          :payload="charge.payloadDynamic"
          caption="Satu QR untuk satu nominal."
        />
      </div>

      <div class="mt-4 grid w-full grid-cols-2 gap-2">
        <Button size="sm" @click="navigateTo(`/qr/${charge.id}`)">
          <Maximize2 class="size-4" />
          Layar penuh
        </Button>
        <Button variant="outline" size="sm" @click="share">
          <Share2 class="size-4" />
          Bagikan
        </Button>
      </div>

      <button
        type="button"
        class="mt-3 text-[12px] font-medium text-muted-foreground hover:text-danger"
        @click="emit('cancel')"
      >
        Batalkan QRIS ini
      </button>
    </div>
  </SheetModal>
</template>
