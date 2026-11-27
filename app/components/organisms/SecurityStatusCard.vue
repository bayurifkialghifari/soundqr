<script setup lang="ts">
import { KeyRound, Lock, ShieldCheck } from '@lucide/vue'

defineProps<{ hasPin: boolean }>()

const emit = defineEmits<{
  enable: []
  change: []
  lock: []
  disable: []
}>()
</script>

<template>
  <section class="overflow-hidden rounded-card border border-hairline bg-surface">
    <div class="flex items-start gap-3 px-4 py-4">
      <span
        class="grid size-10 shrink-0 place-items-center rounded-lg"
        :class="hasPin ? 'bg-paid-soft text-paid' : 'bg-raised text-muted-foreground'"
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
      <StatusPill :tone="hasPin ? 'paid' : 'neutral'" dot>
        {{ hasPin ? 'Aman' : 'Terbuka' }}
      </StatusPill>
    </div>

    <div class="divide-y divide-hairline border-t border-hairline">
      <button
        v-if="!hasPin"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-raised/50"
        @click="emit('enable')"
      >
        <KeyRound class="size-4 text-muted-foreground" />
        <span class="flex-1 text-[13px] font-medium">Aktifkan PIN</span>
        <span class="text-[11px] text-muted-foreground">6 angka</span>
      </button>

      <button
        v-if="hasPin"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-raised/50"
        @click="emit('change')"
      >
        <KeyRound class="size-4 text-muted-foreground" />
        <span class="flex-1 text-[13px] font-medium">Ubah PIN</span>
      </button>

      <button
        v-if="hasPin"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-raised/50"
        @click="emit('lock')"
      >
        <Lock class="size-4 text-muted-foreground" />
        <span class="flex-1 text-[13px] font-medium">Kunci setelan sekarang</span>
      </button>

      <button
        v-if="hasPin"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-3 text-left text-danger hover:bg-danger-soft/50"
        @click="emit('disable')"
      >
        <Lock class="size-4" />
        <span class="flex-1 text-[13px] font-medium">Matikan PIN</span>
      </button>
    </div>
  </section>
</template>
