<script setup lang="ts">
import { ChevronRight, KeyRound, Lock, ShieldCheck } from '@lucide/vue'

defineProps<{ hasPin: boolean }>()

const emit = defineEmits<{
  enable: []
  change: []
  lock: []
  disable: []
}>()
</script>

<template>
  <section class="overflow-hidden rounded-card bg-surface shadow-float">
    <div class="flex items-start gap-3 px-4 py-4">
      <span
        class="grid size-11 shrink-0 place-items-center rounded-xl"
        :class="hasPin ? 'bg-paid-soft text-paid' : 'bg-review-soft text-review'"
      >
        <ShieldCheck class="size-5" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[14px] font-semibold">{{ hasPin ? 'PIN aktif' : 'Belum ada PIN' }}</p>
        <p class="mt-0.5 text-[11.5px] leading-4 text-muted-foreground">
          {{
            hasPin
              ? 'Setelan meminta PIN setelah aplikasi ditutup atau sesi berakhir.'
              : 'Siapa pun bisa membuka setelan. Kasir tetap bisa dipakai tanpa PIN.'
          }}
        </p>
      </div>
      <StatusPill :tone="hasPin ? 'paid' : 'review'" dot>
        {{ hasPin ? 'Aman' : 'Terbuka' }}
      </StatusPill>
    </div>

    <div class="divide-y divide-hairline border-t border-hairline">
      <button
        v-if="!hasPin"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-raised/50"
        @click="emit('enable')"
      >
        <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-cta/10 text-cta">
          <KeyRound class="size-4" />
        </span>
        <span class="flex-1 text-[13px] font-medium">Aktifkan PIN</span>
        <span class="text-[11px] text-muted-foreground">6 angka</span>
        <ChevronRight class="size-4 text-muted-foreground/70" />
      </button>

      <button
        v-if="hasPin"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-raised/50"
        @click="emit('change')"
      >
        <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-soft text-blue">
          <KeyRound class="size-4" />
        </span>
        <span class="flex-1 text-[13px] font-medium">Ubah PIN</span>
        <ChevronRight class="size-4 text-muted-foreground/70" />
      </button>

      <button
        v-if="hasPin"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-raised/50"
        @click="emit('lock')"
      >
        <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-soft text-violet">
          <Lock class="size-4" />
        </span>
        <span class="flex-1 text-[13px] font-medium">Kunci setelan sekarang</span>
        <ChevronRight class="size-4 text-muted-foreground/70" />
      </button>

      <button
        v-if="hasPin"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left text-danger transition-colors hover:bg-danger-soft/50"
        @click="emit('disable')"
      >
        <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-danger-soft text-danger">
          <Lock class="size-4" />
        </span>
        <span class="flex-1 text-[13px] font-medium">Matikan PIN</span>
        <ChevronRight class="size-4 opacity-70" />
      </button>
    </div>
  </section>
</template>
