<script setup lang="ts">
import { Play, Send } from '@lucide/vue'
import type { ParsedNotification, Sensitivity } from '~/lib/types'

type Decision = 'announce' | 'review' | 'ignore'

defineProps<{
  parsed: ParsedNotification
  decision: Decision
  threshold: number
  sensitivity: Sensitivity
  ingesting: boolean
}>()

const emit = defineEmits<{ ingest: []; play: [] }>()
</script>

<template>
  <section
    class="overflow-hidden rounded-card border bg-surface"
    :class="parsed.matched ? 'border-paid/40' : 'border-hairline'"
  >
    <div class="flex items-center justify-between px-4 pt-3.5">
      <p class="micro-label">Hasil parsing</p>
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

    <div class="px-4 pt-2 pb-3">
      <div class="flex items-baseline justify-between gap-3">
        <Money v-if="parsed.amount != null" :amount="parsed.amount" size="lg" />
        <span v-else class="text-[20px] font-semibold text-muted-foreground">—</span>
        <div class="text-right">
          <p class="micro-label">Keyakinan</p>
          <p class="font-mono text-[13px] font-semibold">{{ parsed.confidence }}%</p>
        </div>
      </div>

      <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-raised">
        <div
          class="h-full rounded-full transition-all"
          :class="parsed.confidence >= threshold ? 'bg-paid' : parsed.confidence >= 50 ? 'bg-review' : 'bg-danger'"
          :style="{ width: parsed.confidence + '%' }"
        />
      </div>
      <p class="mt-1 text-[10.5px] text-muted-foreground">
        Ambang {{ sensitivity }}: {{ threshold }}% · keputusan: {{ decision }}
      </p>

      <dl class="mt-3 grid grid-cols-2 gap-2 border-t border-hairline pt-3">
        <div>
          <dt class="micro-label">Pengirim</dt>
          <dd class="mt-0.5 truncate text-[12px] font-medium">{{ parsed.sender || '—' }}</dd>
        </div>
        <div>
          <dt class="micro-label">Jenis</dt>
          <dd class="mt-0.5 text-[12px] font-medium uppercase">
            {{ parsed.kind }} · {{ parsed.direction }}
          </dd>
        </div>
      </dl>

      <p
        class="mt-2.5 rounded-lg px-2.5 py-2 text-[11px] leading-4"
        :class="parsed.matched ? 'bg-paid-soft/70 text-muted-foreground' : 'bg-danger-soft/60 text-danger'"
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
