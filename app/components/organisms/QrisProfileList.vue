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

const primary = computed(() => props.profiles.find((item) => item.isPrimary) ?? props.profiles[0] ?? null)
const others = computed(() => props.profiles.filter((item) => item.id !== primary.value?.id))
</script>

<template>
  <BentoGrid v-if="profiles.length && primary">
    <BentoTile span="hero" padding="none" class="overflow-hidden">
      <button type="button" class="w-full text-left" @click="emit('detail', primary)">
        <div class="flex items-center justify-between gap-3 px-4 pt-3.5">
          <QrisBadge />
          <ChevronRight class="size-4 text-muted-foreground" />
        </div>

        <div class="flex items-center gap-4 px-4 py-4">
          <div class="w-[112px] shrink-0 rounded-xl border border-hairline bg-surface-strong p-2">
            <QrCanvas :payload="primary.payloadStatic" caption="" />
          </div>
          <div class="min-w-0">
            <p class="truncate text-[16px] leading-tight font-semibold">{{ primary.label }}</p>
            <p class="mt-1 truncate text-[11.5px] text-muted-foreground">
              {{ primary.merchantName }}
            </p>
            <p class="truncate text-[11.5px] text-muted-foreground">{{ primary.merchantCity }}</p>
            <p class="mt-2 truncate font-mono text-[10px] text-muted-foreground/80">
              {{ primary.nmid || 'NMID tidak terbaca' }}
            </p>
          </div>
        </div>

        <div class="flex border-t border-hairline text-[11.5px]">
          <span class="flex flex-1 items-center justify-center gap-1.5 py-2.5 font-medium text-muted-foreground">
            <QrCode class="size-3.5" />
            Lihat QR
          </span>
        </div>
      </button>
    </BentoTile>

    <BentoTile
      v-for="profile in others"
      :key="profile.id"
      as="button"
      padding="sm"
      class="flex min-h-[96px] flex-col justify-between hover:bg-raised/40"
      @click="emit('detail', profile)"
    >
      <div class="flex items-center justify-between">
        <Store class="size-4 text-muted-foreground" />
        <StatusDot>Cadangan</StatusDot>
      </div>
      <div class="min-w-0">
        <p class="truncate text-[13px] font-semibold">{{ profile.label }}</p>
        <p class="mt-0.5 truncate text-[11px] text-muted-foreground">
          {{ profile.merchantCity || 'Tanpa kota' }}
        </p>
      </div>
    </BentoTile>

    <BentoTile
      span="wide"
      tone="dashed"
      as="button"
      padding="sm"
      class="flex items-center justify-center gap-2 py-4 text-[12.5px] font-medium text-muted-foreground hover:bg-raised/40 hover:text-foreground"
      @click="emit('add')"
    >
      <Plus class="size-4" />
      Tambah QRIS
    </BentoTile>
  </BentoGrid>

  <BentoTile v-else span="wide" tone="dashed" padding="md" class="text-center">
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
  </BentoTile>
</template>
