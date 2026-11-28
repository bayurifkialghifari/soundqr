<script setup lang="ts">
import { ClipboardPaste, Image, Plus } from '@lucide/vue'
import type { ParsedQris } from '~/lib/qris/parse'

const open = defineModel<boolean>({ default: false })
const draftLabel = defineModel<string>('draftLabel', { default: '' })
const draftPayload = defineModel<string>('draftPayload', { default: '' })
const draftName = defineModel<string>('draftName', { default: '' })
const draftCity = defineModel<string>('draftCity', { default: '' })

const props = defineProps<{
  uploading: boolean
  saving: boolean
  scanError: string | null
  parsed: ParsedQris | null
}>()

const nameCut = computed(() => (props.parsed?.merchantName.length ?? 0) >= 25)
const cityCut = computed(() => (props.parsed?.merchantCity.length ?? 0) >= 15)

const emit = defineEmits<{ upload: []; demo: []; save: [] }>()
</script>

<template>
  <SheetModal
    v-model="open"
    title="Tambah QRIS"
    description="Unggah gambar QRIS atau tempel kode payload."
  >
    <div class="space-y-3.5">
      <div class="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" :disabled="uploading" @click="emit('upload')">
          <Image class="size-4" />
          {{ uploading ? 'Membaca…' : 'Unggah gambar' }}
        </Button>
        <Button variant="outline" size="sm" @click="draftPayload = ''">
          <ClipboardPaste class="size-4" />
          Kosongkan
        </Button>
      </div>

      <div>
        <label class="micro-label mb-1.5 block" for="payload">Payload QRIS</label>
        <Textarea
          id="payload"
          v-model="draftPayload"
          rows="5"
          class="font-mono text-[11px]"
          spellcheck="false"
          placeholder="00020101021126…"
        />
      </div>

      <p v-if="scanError" class="text-[11.5px] text-danger">{{ scanError }}</p>

      <div v-if="parsed" class="rounded-lg border border-hairline p-3">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="line-clamp-2 break-words text-[13px] font-semibold">{{ parsed.merchantName || 'Tanpa nama' }}</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">
              {{ parsed.merchantCity || 'Kota tidak ada' }} · {{ parsed.provider || 'QRIS' }}
            </p>
          </div>
          <StatusPill :tone="parsed.valid ? 'paid' : 'danger'">
            {{ parsed.valid ? 'Valid' : 'Bermasalah' }}
          </StatusPill>
        </div>
        <p class="mt-1.5 font-mono text-[10.5px] text-muted-foreground">
          {{ parsed.method === 'dynamic' ? 'Dinamis' : 'Statis' }} ·
          {{ parsed.nmid || 'tanpa NMID' }}
        </p>
        <ul v-if="parsed.errors.length" class="mt-2 space-y-1">
          <li v-for="item in parsed.errors" :key="item" class="text-[11px] text-danger">{{ item }}</li>
        </ul>
        <ul v-if="parsed.warnings.length" class="mt-1 space-y-1">
          <li v-for="item in parsed.warnings" :key="item" class="text-[11px] text-review">{{ item }}</li>
        </ul>
      </div>

      <div v-if="parsed" class="grid gap-3">
        <div>
          <label class="micro-label mb-1.5 block" for="draft-name">Nama merchant</label>
          <Input id="draft-name" v-model="draftName" placeholder="Nama usaha" />
        </div>
        <div>
          <label class="micro-label mb-1.5 block" for="draft-city">Kota</label>
          <Input id="draft-city" v-model="draftCity" placeholder="Kota" />
        </div>
        <p v-if="nameCut || cityCut" class="text-[11px] leading-[1.45] text-muted-foreground">
          Penerbit memotong nama (25 karakter) dan kota (15 karakter) di dalam QRIS.
          Isian ini hanya untuk tampilan aplikasi; isi QR tetap sama.
        </p>
      </div>

      <div>
        <label class="micro-label mb-1.5 block" for="qris-label">Nama QRIS</label>
        <Input id="qris-label" v-model="draftLabel" :placeholder="parsed?.merchantName || 'Kasir utama'" />
        <p class="mt-1.5 text-[11px] leading-[1.45] text-muted-foreground">
          Untuk membedakan QRIS di kasir. Boleh dikosongkan.
        </p>
      </div>

      <Button class="w-full" :disabled="saving || !parsed?.valid" @click="emit('save')">
        <Plus class="size-4" />
        {{ saving ? 'Menyimpan…' : 'Simpan QRIS' }}
      </Button>

      <button
        type="button"
        class="w-full text-center text-[11.5px] text-muted-foreground hover:text-foreground"
        @click="emit('demo')"
      >
        Atau tambahkan QRIS demo
      </button>
    </div>
  </SheetModal>
</template>
