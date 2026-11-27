<script setup lang="ts">
import { Check, ClipboardPaste, Image, QrCode, Sparkles } from '@lucide/vue'
import type { ParsedQris } from '~/lib/qris/parse'
import type { QrisProfile } from '~/lib/types'

defineProps<{
  parsed: ParsedQris | null
  valid: boolean
  scanError: string | null
  profiles: QrisProfile[]
  busy: boolean
}>()

const payload = defineModel<string>('payload', { default: '' })
const label = defineModel<string>('label', { default: '' })
const showPaste = defineModel<boolean>('showPaste', { default: false })

const emit = defineEmits<{ upload: []; demo: [] }>()
</script>

<template>
  <div>
    <h1 class="mt-5 text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">
      Tambahkan QRIS merchant
    </h1>
    <p class="mt-2 text-[13px] leading-6 text-muted-foreground">
      QRIS ini dipakai untuk membuat nominal dinamis. Semua diproses lokal.
    </p>

    <BentoGrid class="mt-5">
      <BentoTile
        span="hero"
        :tone="parsed ? 'surface' : 'dashed'"
        padding="md"
        class="flex min-h-[208px] flex-col justify-between"
      >
        <template v-if="parsed">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <TileLabel>QRIS terbaca</TileLabel>
              <p class="mt-1 truncate text-[16px] font-semibold">
                {{ parsed.merchantName || 'Tanpa nama' }}
              </p>
              <p class="mt-0.5 text-[11.5px] text-muted-foreground">
                {{ parsed.merchantCity || '—' }} · {{ parsed.provider || 'QRIS' }}
              </p>
            </div>
            <StatusPill :tone="valid ? 'paid' : 'danger'">
              {{ valid ? 'Valid' : 'Bermasalah' }}
            </StatusPill>
          </div>

          <p class="font-mono text-[10.5px] leading-4 text-muted-foreground">
            {{ parsed.method === 'dynamic' ? 'Dinamis' : 'Statis' }}
            <template v-if="parsed.nmid"> · {{ parsed.nmid }}</template>
          </p>

          <ul v-if="parsed.errors.length" class="space-y-1">
            <li v-for="item in parsed.errors" :key="item" class="text-[11px] leading-4 text-danger">
              {{ item }}
            </li>
          </ul>

          <Button variant="outline" size="sm" @click="emit('upload')">
            <Image class="size-4" />
            Ganti gambar
          </Button>
        </template>

        <template v-else>
          <div class="flex flex-col items-center justify-center py-1 text-center">
            <span class="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
              <QrCode class="size-7" />
            </span>
            <p class="mt-3 text-[15px] font-semibold">Unggah gambar QRIS</p>
            <p class="mt-1 text-[11.5px] leading-4 text-muted-foreground">
              JPG atau PNG. Diproses di perangkat.
            </p>
          </div>
          <Button class="w-full" size="sm" @click="emit('upload')">
            <Image class="size-4" />
            Pilih gambar
          </Button>
        </template>
      </BentoTile>

      <BentoTile
        as="button"
        padding="sm"
        class="flex min-h-[96px] flex-col justify-between hover:bg-raised/40"
        @click="showPaste = !showPaste"
      >
        <ClipboardPaste class="size-4 text-muted-foreground" />
        <div>
          <p class="text-[13px] font-semibold">Tempel kode</p>
          <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">Payload mentah</p>
        </div>
      </BentoTile>

      <BentoTile
        as="button"
        padding="sm"
        class="flex min-h-[96px] flex-col justify-between hover:bg-raised/40"
        :class="busy ? 'opacity-60' : ''"
        :disabled="busy"
        @click="emit('demo')"
      >
        <Sparkles class="size-4 text-muted-foreground" />
        <div>
          <p class="text-[13px] font-semibold">Pakai demo</p>
          <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">Coba tanpa QRIS asli</p>
        </div>
      </BentoTile>

      <BentoTile v-if="showPaste" span="wide" padding="sm">
        <label class="micro-label mb-1.5 block" for="payload">Payload QRIS</label>
        <Textarea
          id="payload"
          v-model="payload"
          rows="4"
          placeholder="00020101021126…"
          class="font-mono text-[11.5px]"
          spellcheck="false"
        />
      </BentoTile>

      <BentoTile span="wide" padding="sm">
        <label class="micro-label mb-1.5 block" for="label">Nama tampilan (opsional)</label>
        <Input id="label" v-model="label" placeholder="Contoh: Kasir depan" />
      </BentoTile>

      <BentoTile v-if="scanError" span="wide" tone="brand" padding="sm">
        <p class="text-[12px] leading-4 text-danger">{{ scanError }}</p>
      </BentoTile>
    </BentoGrid>

    <p v-if="profiles.length" class="mt-3 flex items-center gap-1.5 px-1 text-[12px] text-paid">
      <Check class="size-3.5" />
      {{ profiles.length }} QRIS sudah tersimpan.
    </p>
  </div>
</template>
