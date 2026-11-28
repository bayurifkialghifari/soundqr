<script setup lang="ts">
import { ChevronRight, Plus, QrCode, Store, Upload } from '@lucide/vue'
import type { QrisProfile } from '~/lib/types'

const props = defineProps<{ profiles: QrisProfile[] }>()

const emit = defineEmits<{
  add: []
  demo: []
  detail: [profile: QrisProfile]
  primary: [profile: QrisProfile]
}>()

const primary = computed(
  () => props.profiles.find((item) => item.isPrimary) ?? props.profiles[0] ?? null
)
const others = computed(() => props.profiles.filter((item) => item.id !== primary.value?.id))
</script>

<template>
  <div v-if="profiles.length && primary" class="space-y-3">
    <section class="overflow-hidden rounded-card bg-surface shadow-float">
      <button type="button" class="w-full text-left" @click="emit('detail', primary)">
        <div class="flex items-center justify-between gap-3 px-4 pt-4">
          <QrisBadge />
          <span class="text-[10.5px] text-muted-foreground">
            {{ profiles.length }} QRIS tersimpan
          </span>
        </div>

        <div class="flex items-center gap-3.5 px-4 py-4">
          <div class="w-[104px] shrink-0 rounded-2xl bg-white p-2 ring-1 ring-hairline">
            <QrCanvas :payload="primary.payloadStatic" caption="" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-[9.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Merchant
            </p>
            <p class="mt-0.5 line-clamp-2 break-words text-[16px] leading-tight font-semibold">
              {{ primary.label }}
            </p>
            <p class="mt-1 truncate text-[11.5px] text-muted-foreground">
              {{ primary.merchantName }}
            </p>
            <p class="truncate text-[11.5px] text-muted-foreground">
              {{ primary.merchantCity || 'Tanpa kota' }}
            </p>
            <p class="mt-2 truncate font-mono text-[10px] text-muted-foreground/80">
              {{ primary.nmid || 'NMID tidak terbaca' }}
            </p>
          </div>
        </div>

        <div class="flex items-center justify-between border-t border-hairline px-4 py-2.5">
          <span class="flex items-center gap-1.5 text-[11.5px] font-semibold text-brand">
            <QrCode class="size-3.5" />
            Lihat QR
          </span>
          <span class="flex items-center gap-0.5 text-[10.5px] text-muted-foreground">
            Ketuk untuk detail
            <ChevronRight class="size-3.5" />
          </span>
        </div>
      </button>
    </section>

    <div v-if="others.length" class="grid grid-cols-2 gap-2.5">
      <button
        v-for="profile in others"
        :key="profile.id"
        type="button"
        class="flex min-h-[96px] flex-col justify-between rounded-card bg-surface p-3.5 text-left shadow-card transition-colors hover:bg-raised/40"
        @click="emit('detail', profile)"
      >
        <div class="flex items-center justify-between">
          <span class="grid size-8 place-items-center rounded-xl bg-blue-soft text-blue">
            <Store class="size-4" />
          </span>
          <StatusDot>Cadangan</StatusDot>
        </div>
        <div class="mt-3 min-w-0">
          <p class="line-clamp-2 break-words text-[13px] font-semibold">{{ profile.label }}</p>
          <p class="mt-0.5 truncate text-[11px] text-muted-foreground">
            {{ profile.merchantCity || 'Tanpa kota' }}
          </p>
        </div>
      </button>
    </div>

    <button
      type="button"
      class="flex w-full items-center justify-center gap-2 rounded-card border border-dashed border-hairline bg-transparent py-4 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
      @click="emit('add')"
    >
      <Plus class="size-4" />
      Tambah QRIS
    </button>
  </div>

  <section
    v-else
    class="rounded-card border border-dashed border-hairline bg-surface/70 px-5 py-7 text-center"
  >
    <div class="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
      <QrCode class="size-6" />
    </div>
    <p class="mt-3 text-[15px] font-semibold">Belum ada QRIS</p>
    <p class="mx-auto mt-1 max-w-[18rem] text-[12px] leading-5 text-muted-foreground">
      Unggah gambar QRIS merchant atau tempel payload-nya. Semua diproses lokal.
    </p>
    <div class="mt-4 flex justify-center gap-2">
      <Button size="sm" @click="emit('add')">
        <Upload class="size-4" />
        Tambah QRIS
      </Button>
      <Button variant="outline" size="sm" @click="emit('demo')">Pakai demo</Button>
    </div>
  </section>
</template>
