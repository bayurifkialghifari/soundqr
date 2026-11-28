<script setup lang="ts">
import { Check, Copy, Pencil, Share2, Trash } from '@lucide/vue'
import { toast } from 'vue-sonner'
import QrCanvas from '~/components/molecules/QrCanvas.vue'
import { shareImageDataUrl } from '~/lib/share'
import type { ParsedQris } from '~/lib/qris/parse'
import type { QrisProfile } from '~/lib/types'

const props = defineProps<{
  selected: QrisProfile | null
  detailParsed: ParsedQris | null
  confirmDelete: boolean
  editing: boolean
  saving: boolean
}>()

const open = defineModel<boolean>({ default: false })
const label = defineModel<string>('label', { required: true })
const merchantName = defineModel<string>('merchantName', { required: true })
const merchantCity = defineModel<string>('merchantCity', { required: true })

const emit = defineEmits<{
  primary: [profile: QrisProfile]
  copy: []
  delete: []
  edit: []
  cancelEdit: []
  save: []
}>()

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

      <template v-if="!editing">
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

        <button
          type="button"
          class="flex w-full items-center justify-center gap-1.5 rounded-md py-2 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-raised hover:text-foreground"
          @click="emit('edit')"
        >
          <Pencil class="size-3.5" />
          Perbaiki nama merchant
        </button>

        <div v-if="detailParsed?.warnings.length" class="rounded-lg bg-review-soft/70 p-3">
          <p class="micro-label text-review">Catatan</p>
          <ul class="mt-1 space-y-1">
            <li
              v-for="item in detailParsed.warnings"
              :key="item"
              class="text-[11px] leading-4 text-review"
            >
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
      </template>

      <div v-else class="space-y-3 rounded-lg border border-hairline p-3.5">
        <p class="text-[11.5px] leading-4 text-muted-foreground">
          Nama dari QRIS kadang terpotong. Ubah agar mudah dikenali di kasir.
        </p>

        <div>
          <label class="micro-label mb-1.5 block" for="qris-detail-label">Nama tampilan</label>
          <Input id="qris-detail-label" v-model="label" placeholder="Contoh: Kasir utama" />
        </div>

        <div>
          <label class="micro-label mb-1.5 block" for="qris-detail-name">Nama merchant</label>
          <Input id="qris-detail-name" v-model="merchantName" placeholder="Nama usaha" />
        </div>

        <div>
          <label class="micro-label mb-1.5 block" for="qris-detail-city">Kota</label>
          <Input id="qris-detail-city" v-model="merchantCity" placeholder="Kota" />
        </div>

        <div class="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            class="flex-1"
            :disabled="saving"
            @click="emit('cancelEdit')"
          >
            Batal
          </Button>
          <Button size="sm" class="flex-1" :disabled="saving" @click="emit('save')">
            {{ saving ? 'Menyimpan…' : 'Simpan' }}
          </Button>
        </div>
      </div>
    </div>
  </SheetModal>
</template>
