<script setup lang="ts">
import { BadgeCheck, Check, QrCode, Store, Upload } from '@lucide/vue'
import type { QrisProfile } from '~/lib/types'

defineProps<{ profiles: QrisProfile[] }>()

const emit = defineEmits<{
  add: []
  demo: []
  detail: [profile: QrisProfile]
  primary: [profile: QrisProfile]
}>()
</script>

<template>
  <div v-if="!profiles.length" class="rounded-xl border border-dashed border-hairline bg-surface">
    <EmptyState
      title="Belum ada QRIS"
      description="Unggah gambar QRIS merchant atau tempel payload-nya. Semua diproses lokal."
    >
      <template #icon>
        <QrCode class="size-5" />
      </template>
      <Button size="sm" @click="emit('add')">
        <Upload class="size-4" />
        Tambah QRIS
      </Button>
      <Button variant="outline" size="sm" @click="emit('demo')">Pakai demo</Button>
    </EmptyState>
  </div>

  <div v-else class="space-y-2.5">
    <article
      v-for="profile in profiles"
      :key="profile.id"
      class="overflow-hidden rounded-xl border bg-surface transition-colors"
      :class="profile.isPrimary ? 'border-paid/40' : 'border-hairline'"
    >
      <button
        type="button"
        class="flex w-full items-start gap-3 px-4 pt-3.5 text-left"
        @click="emit('detail', profile)"
      >
        <span
          class="grid size-11 shrink-0 place-items-center rounded-lg border"
          :class="profile.isPrimary ? 'border-paid/40 bg-paid-soft text-paid' : 'border-hairline bg-raised text-muted-foreground'"
        >
          <Store class="size-5" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-1.5">
            <span class="truncate text-[14px] font-semibold">{{ profile.label }}</span>
            <BadgeCheck v-if="profile.isPrimary" class="size-4 shrink-0 text-paid" />
          </span>
          <span class="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
            {{ profile.merchantName }} · {{ profile.merchantCity }}
          </span>
          <span class="mt-1 block truncate font-mono text-[10.5px] text-muted-foreground/80">
            {{ profile.nmid || 'NMID tidak terbaca' }}
          </span>
        </span>
        <StatusPill :tone="profile.isPrimary ? 'paid' : 'neutral'">
          {{ profile.isPrimary ? 'Utama' : 'Cadangan' }}
        </StatusPill>
      </button>

      <div class="mt-3 flex divide-x divide-hairline border-t border-hairline text-[11.5px]">
        <button
          type="button"
          class="flex flex-1 items-center justify-center gap-1.5 py-2.5 font-medium text-muted-foreground hover:bg-raised/50 disabled:opacity-40"
          :disabled="profile.isPrimary"
          @click="emit('primary', profile)"
        >
          <Check class="size-3.5" />
          {{ profile.isPrimary ? 'Dipakai' : 'Jadikan utama' }}
        </button>
        <button
          type="button"
          class="flex flex-1 items-center justify-center gap-1.5 py-2.5 font-medium text-muted-foreground hover:bg-raised/50"
          @click="emit('detail', profile)"
        >
          <QrCode class="size-3.5" />
          Lihat QR
        </button>
      </div>
    </article>
  </div>
</template>
