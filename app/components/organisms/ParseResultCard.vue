<script setup lang="ts">
import { Play, ScanSearch, Send } from '@lucide/vue'
import type { ParsedNotification, Sensitivity } from '~/lib/types'

type Decision = 'announce' | 'review' | 'ignore'

const props = defineProps<{
  parsed: ParsedNotification
  decision: Decision
  threshold: number
  sensitivity: Sensitivity
  ingesting: boolean
}>()

const emit = defineEmits<{ ingest: []; play: [] }>()

const decisionLabel = computed(() => {
  if (props.decision === 'announce') return 'Umumkan'
  if (props.decision === 'review') return 'Tinjau'
  return 'Abaikan'
})

const directionLabel = computed(() => {
  if (props.parsed.direction === 'in') return 'masuk'
  if (props.parsed.direction === 'out') return 'keluar'
  return 'tidak pasti'
})
</script>

<template>
  <section class="overflow-hidden rounded-card bg-surface shadow-card">
    <div class="flex items-center gap-3 px-4 pt-4">
      <span
        class="grid size-9 shrink-0 place-items-center rounded-xl"
        :class="parsed.matched ? 'bg-paid-soft text-paid' : 'bg-danger-soft text-danger'"
      >
        <ScanSearch class="size-[18px]" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[13px] font-semibold">Hasil parsing</p>
        <p class="mt-0.5 text-[10.5px] text-muted-foreground">
          Keyakinan {{ parsed.confidence }}% · ambang {{ sensitivity }} {{ threshold }}%
        </p>
      </div>
      <StatusPill
        :tone="parsed.matched ? (decision === 'announce' ? 'paid' : 'review') : 'danger'"
        dot
      >
        {{
          parsed.matched
            ? decision === 'announce'
              ? 'Disuarakan'
              : decision === 'review'
                ? 'Tinjau'
                : 'Diabaikan'
            : 'Tidak cocok'
        }}
      </StatusPill>
    </div>

    <div class="px-4 pt-3 pb-4">
      <div class="flex items-baseline justify-between gap-3">
        <Money v-if="parsed.amount != null" :amount="parsed.amount" size="lg" />
        <span v-else class="text-[20px] font-semibold text-muted-foreground">—</span>
        <p class="font-mono text-[11px] text-muted-foreground">
          {{ parsed.kind }} · {{ directionLabel }}
        </p>
      </div>

      <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-raised">
        <div
          class="h-full rounded-full transition-all"
          :class="
            parsed.confidence >= threshold
              ? 'bg-paid'
              : parsed.confidence >= 50
                ? 'bg-review'
                : 'bg-danger'
          "
          :style="{ width: parsed.confidence + '%' }"
        />
      </div>

      <dl class="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-raised/40 p-2.5">
        <div>
          <dt class="micro-label">Pengirim</dt>
          <dd class="mt-0.5 truncate text-[12px] font-medium">{{ parsed.sender || '—' }}</dd>
        </div>
        <div>
          <dt class="micro-label">Keputusan</dt>
          <dd class="mt-0.5 text-[12px] font-medium">{{ decisionLabel }}</dd>
        </div>
      </dl>

      <p
        class="mt-2.5 rounded-lg px-2.5 py-2 text-[11px] leading-4"
        :class="
          parsed.matched ? 'bg-paid-soft/70 text-muted-foreground' : 'bg-danger-soft/60 text-danger'
        "
      >
        {{ parsed.reason }}
      </p>
    </div>

    <div class="flex gap-2 border-t border-hairline p-3">
      <Button size="sm" class="flex-1" :disabled="ingesting" @click="emit('ingest')">
        <Send class="size-4" />
        {{ ingesting ? 'Memproses…' : 'Proses & simpan' }}
      </Button>
      <Button variant="outline" size="sm" :disabled="parsed.amount == null" @click="emit('play')">
        <Play class="size-4" />
        Suara
      </Button>
    </div>
  </section>
</template>
