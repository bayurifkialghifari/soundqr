<script setup lang="ts">
import { Image, QrCode } from '@lucide/vue'
import QrCanvas from '~/components/molecules/QrCanvas.vue'
import type { ParsedQris } from '~/lib/qris/parse'

defineProps<{
  parsed: ParsedQris | null
  valid: boolean
  scanError: string | null
  busy: boolean
}>()

const payload = defineModel<string>('payload', { default: '' })
const label = defineModel<string>('label', { default: '' })

const emit = defineEmits<{ upload: [] }>()
</script>

<template>
  <div class="flex flex-col">
    <h1 class="text-[27px] leading-[1.1] font-bold tracking-[-0.03em]">Tambah QRIS.</h1>
    <p class="mt-2 text-[12.5px] leading-[1.55] text-muted-foreground">
      Ambil gambar QRIS statis merchant. Semua diproses di perangkat.
    </p>

    <button
      type="button"
      class="mt-5 flex w-full flex-col items-center rounded-2xl border border-dashed border-hairline bg-surface-strong px-4 py-5 text-center transition-colors hover:border-brand/50"
      :disabled="busy"
      @click="emit('upload')"
    >
      <template v-if="parsed">
        <div class="w-[132px] rounded-xl bg-white p-2">
          <QrCanvas :payload="payload" caption="" />
        </div>
        <p class="mt-3 truncate text-[13px] font-semibold">
          {{ parsed.merchantName || 'QRIS merchant' }}
        </p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">
          {{ parsed.merchantCity || '—' }} ·
          {{ parsed.method === 'dynamic' ? 'Dinamis' : 'Statis' }}
        </p>
      </template>

      <template v-else>
        <span class="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
          <QrCode class="size-6" />
        </span>
        <p class="mt-3 text-[13px] font-semibold">Pilih gambar QRIS</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">
          Foto atau tangkapan layar dari galeri
        </p>
      </template>

      <span class="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-brand">
        <Image class="size-3.5" />
        {{ parsed ? 'Ganti gambar' : 'Dari galeri' }}
      </span>
    </button>

    <template v-if="parsed">
      <div class="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-hairline px-3.5 py-3">
        <span class="min-w-0 truncate font-mono text-[10.5px] text-muted-foreground">
          {{ parsed.nmid || 'Tanpa NMID' }}
        </span>
        <StatusPill :tone="valid ? 'paid' : 'danger'">
          {{ valid ? 'Valid' : 'Bermasalah' }}
        </StatusPill>
      </div>

      <ul v-if="parsed.errors.length" class="mt-2 space-y-1 px-1">
        <li v-for="item in parsed.errors" :key="item" class="text-[11px] leading-[1.5] text-danger">
          {{ item }}
        </li>
      </ul>

      <div class="mt-3">
        <label class="micro-label mb-1.5 block" for="label">Nama QRIS</label>
        <Input id="label" v-model="label" placeholder="Contoh: Kasir depan" />
        <p class="mt-1.5 text-[11px] leading-[1.45] text-muted-foreground">
          Untuk membedakan QRIS di kasir. Boleh dikosongkan.
        </p>
      </div>
    </template>

    <p v-if="scanError" class="mt-2.5 px-1 text-[11.5px] leading-[1.5] text-danger">
      {{ scanError }}
    </p>
  </div>
</template>
