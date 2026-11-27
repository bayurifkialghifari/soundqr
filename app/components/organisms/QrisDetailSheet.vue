<script setup lang="ts">
import { Check, Copy, Share2, Trash } from '@lucide/vue'
import { toast } from 'vue-sonner'
import QrCanvas from '~/components/molecules/QrCanvas.vue'
import { shareImageDataUrl } from '~/lib/share'
import type { ParsedQris } from '~/lib/qris/parse'
import type { QrisProfile } from '~/lib/types'

const props = defineProps<{
  selected: QrisProfile | null
  detailParsed: ParsedQris | null
  confirmDelete: boolean
}>()

const open = defineModel<boolean>({ default: false })

const emit = defineEmits<{ primary: [profile: QrisProfile]; copy: []; delete: [] }>()

const qrRef = ref<InstanceType<typeof QrCanvas> | null>(null)

async function shareQr() {
  const dataUrl = qrRef.value?.toDataUrl()
  if (!dataUrl) return
  const result = await shareImageDataUrl(dataUrl, `qris-${props.selected?.label ?? 'merchant'}.png`)
  if (result === 'download') toast.success('Gambar QR diunduh')
  if (result === 'failed') toast.error('Gagal membagikan QR.')
}
</script>

<template>
  <SheetModal
    v-model="open"
    :title="selected?.label ?? 'QRIS'"
    :description="selected ? selected.merchantName + ' · ' + selected.merchantCity : undefined"
  >
    <div v-if="selected" class="space-y-4">
      <div class="mx-auto w-[218px] rounded-card border border-hairline bg-surface-strong p-3">
        <QrCanvas ref="qrRef" :payload="selected.payloadStatic" caption="" />
      </div>

      <div class="flex justify-center gap-2">
        <Button variant="outline" size="sm" @click="emit('copy')">
          <Copy class="size-4" />
          Salin payload
        </Button>
        <Button variant="outline" size="sm" @click="shareQr">
          <Share2 class="size-4" />
          Bagikan
        </Button>
      </div>

      <dl class="grid grid-cols-2 gap-3 rounded-lg border border-hairline bg-surface p-3.5">
        <div>
          <dt class="micro-label">NMID</dt>
          <dd class="mt-0.5 truncate font-mono text-[11.5px]">{{ selected.nmid || '—' }}</dd>
        </div>
        <div>
          <dt class="micro-label">Provider</dt>
          <dd class="mt-0.5 truncate text-[11.5px] font-medium">{{ selected.provider || '—' }}</dd>
        </div>
        <div>
          <dt class="micro-label">Tipe</dt>
          <dd class="mt-0.5 text-[11.5px] font-medium">
            {{ detailParsed?.method === 'dynamic' ? 'Dinamis' : 'Statis' }}
          </dd>
        </div>
        <div>
          <dt class="micro-label">Sumber</dt>
          <dd class="mt-0.5 text-[11.5px] font-medium capitalize">{{ selected.source }}</dd>
        </div>
      </dl>

      <div v-if="detailParsed?.warnings.length" class="rounded-lg bg-review-soft/70 p-3">
        <p class="micro-label text-review">Catatan</p>
        <ul class="mt-1 space-y-1">
          <li v-for="item in detailParsed.warnings" :key="item" class="text-[11px] leading-4 text-review">
            {{ item }}
          </li>
        </ul>
      </div>

      <Button
        v-if="!selected.isPrimary"
        class="w-full"
        size="sm"
        @click="emit('primary', selected); open = false"
      >
        <Check class="size-4" />
        Jadikan QRIS utama
      </Button>

      <NuxtLink
        to="/kasir"
        class="flex items-center justify-center gap-1 text-[11.5px] text-muted-foreground hover:text-foreground"
      >
        Buat nominal di kasir
      </NuxtLink>

      <button
        type="button"
        class="flex w-full items-center justify-center gap-1.5 rounded-md py-2 text-[12px] font-medium transition-colors"
        :class="confirmDelete ? 'bg-danger text-white' : 'text-danger hover:bg-danger-soft'"
        @click="emit('delete')"
      >
        <Trash class="size-3.5" />
        {{ confirmDelete ? 'Tekan lagi untuk hapus' : 'Hapus QRIS' }}
      </button>
    </div>
  </SheetModal>
</template>
