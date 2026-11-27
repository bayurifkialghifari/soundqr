<script setup lang="ts">
import { Ban, Check, CircleCheck, Copy, RotateCcw, Trash, Volume2 } from '@lucide/vue'
import { formatDayLabel, formatTime } from '~/lib/format'
import { statusMeta } from '~/lib/status'
import type { Transaction, TransactionStatus } from '~/lib/types'

type StatusMeta = ReturnType<typeof statusMeta>

defineProps<{
  selected: Transaction | null
  meta: StatusMeta | null
  busy: boolean
  confirmDelete: boolean
}>()

const open = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  status: [status: TransactionStatus]
  replay: []
  copy: []
  delete: []
}>()
</script>

<template>
  <SheetModal
    v-model="open"
    :title="selected ? selected.sourceLabel : 'Detail'"
    :description="selected ? formatTime(selected.capturedAt) + ' · ' + formatDayLabel(selected.capturedAt) : undefined"
  >
    <div v-if="selected" class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <Money :amount="selected.amount" size="xl" />
        <StatusPill v-if="meta" :tone="meta.tone" dot class="mt-1">
          {{ meta.label }}
        </StatusPill>
      </div>

      <dl class="grid grid-cols-2 gap-3 rounded-lg border border-hairline bg-surface p-3.5">
        <div>
          <dt class="micro-label">Sumber</dt>
          <dd class="mt-0.5 truncate text-[12.5px] font-medium">{{ selected.sourceLabel }}</dd>
        </div>
        <div>
          <dt class="micro-label">Keyakinan</dt>
          <dd class="mt-0.5 font-mono text-[12.5px] font-medium">{{ selected.confidence }}%</dd>
        </div>
        <div>
          <dt class="micro-label">Pengirim</dt>
          <dd class="mt-0.5 truncate text-[12.5px] font-medium">{{ selected.sender || '—' }}</dd>
        </div>
        <div>
          <dt class="micro-label">Jenis</dt>
          <dd class="mt-0.5 text-[12.5px] font-medium uppercase">{{ selected.kind }}</dd>
        </div>
      </dl>

      <div>
        <div class="flex items-center justify-between">
          <p class="micro-label">Teks notifikasi</p>
          <button
            type="button"
            class="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
            @click="emit('copy')"
          >
            <Copy class="size-3" />
            Salin
          </button>
        </div>
        <p class="mt-1.5 max-h-32 overflow-y-auto rounded-lg bg-raised/60 p-3 font-mono text-[11.5px] leading-5 text-muted-foreground">
          {{ selected.rawText }}
        </p>
        <p class="mt-1.5 font-mono text-[10.5px] text-muted-foreground/70">
          {{ selected.sourcePackage }} · {{ selected.dedupeHash }}
        </p>
      </div>

      <div v-if="meta" class="rounded-lg bg-paid-soft/60 px-3 py-2 text-[11.5px] leading-4 text-muted-foreground">
        {{ meta.hint }}
      </div>

      <div class="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" :disabled="busy" @click="emit('replay')">
          <Volume2 class="size-4" />
          Putar suara
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="busy || selected.status === 'linked'"
          @click="emit('status', 'linked')"
        >
          <CircleCheck class="size-4" />
          Tandai diterima
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="busy || selected.status === 'review'"
          @click="emit('status', 'review')"
        >
          <RotateCcw class="size-4" />
          Tinjau ulang
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="busy || selected.status === 'ignored'"
          @click="emit('status', 'ignored')"
        >
          <Ban class="size-4" />
          Abaikan
        </Button>
      </div>

      <button
        type="button"
        class="flex w-full items-center justify-center gap-1.5 rounded-md py-2 text-[12px] font-medium transition-colors"
        :class="confirmDelete ? 'bg-danger text-white' : 'text-danger hover:bg-danger-soft'"
        :disabled="busy"
        @click="emit('delete')"
      >
        <Check v-if="confirmDelete" class="size-3.5" />
        <Trash v-else class="size-3.5" />
        {{ confirmDelete ? 'Tekan lagi untuk hapus permanen' : 'Hapus transaksi' }}
      </button>
    </div>
  </SheetModal>
</template>
