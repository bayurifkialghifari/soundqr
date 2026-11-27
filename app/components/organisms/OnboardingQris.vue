<script setup lang="ts">
import { ArrowRight, Check, ClipboardPaste, Image, QrCode } from '@lucide/vue'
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
    <h1 class="mt-4 text-[25px] leading-tight font-semibold tracking-tight">Tambahkan QRIS merchant</h1>
    <p class="mt-2 text-[13px] leading-6 text-muted-foreground">
      Unggah gambar QRIS atau tempel kode payload. QRIS ini dipakai untuk membuat nominal dinamis.
    </p>

    <div class="mt-5 grid grid-cols-2 gap-2">
      <Button variant="outline" size="sm" @click="emit('upload')">
        <Image class="size-4" />
        Unggah gambar
      </Button>
      <Button variant="outline" size="sm" @click="showPaste = !showPaste">
        <ClipboardPaste class="size-4" />
        Tempel kode
      </Button>
    </div>

    <div v-if="showPaste" class="mt-3">
      <Textarea
        v-model="payload"
        rows="4"
        placeholder="00020101021126…"
        class="font-mono text-[11.5px]"
        spellcheck="false"
      />
    </div>

    <div v-if="parsed" class="mt-3 rounded-xl border border-hairline bg-surface p-3.5">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="truncate text-[14px] font-semibold">{{ parsed.merchantName || 'Tanpa nama' }}</p>
          <p class="mt-0.5 text-[12px] text-muted-foreground">
            {{ parsed.merchantCity || '—' }} · {{ parsed.provider || 'QRIS' }}
          </p>
        </div>
        <StatusPill :tone="valid ? 'paid' : 'danger'">
          {{ valid ? 'Valid' : 'Bermasalah' }}
        </StatusPill>
      </div>
      <p class="mt-2 font-mono text-[11px] text-muted-foreground">
        {{ parsed.method === 'dynamic' ? 'Dinamis' : 'Statis' }}
        <template v-if="parsed.nmid"> · {{ parsed.nmid }}</template>
      </p>
      <ul v-if="parsed.errors.length" class="mt-2 space-y-1">
        <li v-for="item in parsed.errors" :key="item" class="text-[11.5px] text-danger">
          {{ item }}
        </li>
      </ul>
    </div>

    <p v-if="scanError" class="mt-2 text-[12px] text-danger">{{ scanError }}</p>

    <div class="mt-3">
      <label class="micro-label mb-1.5 block" for="label">Nama tampilan (opsional)</label>
      <Input id="label" v-model="label" placeholder="Contoh: Kasir depan" />
    </div>

    <button
      type="button"
      class="mt-4 flex w-full items-center justify-between rounded-lg border border-dashed border-hairline px-3.5 py-3 text-left"
      :disabled="busy"
      @click="emit('demo')"
    >
      <span class="flex items-center gap-2 text-[12.5px] text-muted-foreground">
        <QrCode class="size-4" />
        Atau coba QRIS demo
      </span>
      <ArrowRight class="size-4 text-muted-foreground" />
    </button>

    <p v-if="profiles.length" class="mt-3 flex items-center gap-1.5 text-[12px] text-paid">
      <Check class="size-3.5" />
      {{ profiles.length }} QRIS sudah tersimpan.
    </p>
  </div>
</template>
