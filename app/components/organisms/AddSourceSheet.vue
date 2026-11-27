<script setup lang="ts">
import { Plus, Search } from '@lucide/vue'
import type { InstalledApp, SystemStatus } from '~/lib/types'

defineProps<{
  searchResults: InstalledApp[]
  platform: SystemStatus['platform']
}>()

const open = defineModel<boolean>({ default: false })
const appSearch = defineModel<string>('appSearch', { default: '' })
const manualPackage = defineModel<string>('manualPackage', { default: '' })
const manualLabel = defineModel<string>('manualLabel', { default: '' })

const emit = defineEmits<{ pick: [app: InstalledApp]; add: [] }>()
</script>

<template>
  <SheetModal
    v-model="open"
    title="Tambah aplikasi"
    description="Pilih aplikasi terpasang atau masukkan nama paket."
  >
    <div class="space-y-4">
      <div class="relative">
        <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input v-model="appSearch" placeholder="Cari aplikasi…" class="pl-9" />
      </div>

      <div v-if="searchResults.length" class="max-h-56 overflow-y-auto rounded-lg border border-hairline">
        <button
          v-for="app in searchResults"
          :key="app.package"
          type="button"
          class="flex w-full items-center gap-2.5 border-b border-hairline px-3 py-2.5 text-left last:border-0 hover:bg-raised/60"
          @click="emit('pick', app)"
        >
          <span class="grid size-7 place-items-center rounded bg-raised text-[10px] font-semibold uppercase">
            {{ app.label.slice(0, 2) }}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-[12.5px] font-medium">{{ app.label }}</span>
            <span class="block truncate font-mono text-[10px] text-muted-foreground">{{ app.package }}</span>
          </span>
          <Plus class="size-4 text-muted-foreground" />
        </button>
      </div>

      <p v-else-if="platform === 'android'" class="text-[11.5px] text-muted-foreground">
        Tidak ada aplikasi baru yang cocok. Tambahkan paket manual di bawah.
      </p>

      <div class="rounded-lg border border-dashed border-hairline p-3.5">
        <p class="micro-label mb-2">Paket manual</p>
        <div class="space-y-2">
          <Input v-model="manualPackage" placeholder="id.dana" class="font-mono text-[13px]" />
          <Input v-model="manualLabel" placeholder="Nama tampilan" />
          <Button size="sm" class="w-full" @click="emit('add')">
            <Plus class="size-4" />
            Tambahkan
          </Button>
        </div>
      </div>
    </div>
  </SheetModal>
</template>
