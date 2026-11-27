<script setup lang="ts">
import { RotateCcw } from '@lucide/vue'

const {
  filters,
  reviewCount,
  loading,
  filter,
  selected,
  detailOpen,
  confirmDelete,
  busy,
  groups,
  todayTotal,
  todayCount,
  meta,
  init,
  openDetail,
  updateSelected,
  replay,
  deleteSelected,
  copyRaw,
  refreshAll,
} = useTransactionReview()

onMounted(init)
</script>

<template>
  <div>
    <AppHeader title="Riwayat" eyebrow="Pembayaran" subtitle="Semua notifikasi yang pernah dibaca." sticky>
      <template #actions>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-raised"
          aria-label="Muat ulang"
          @click="refreshAll"
        >
          <RotateCcw class="size-4" :class="loading ? 'animate-spin' : ''" />
        </button>
      </template>
    </AppHeader>

    <div class="px-5 pt-3 md:px-8">
      <div
        class="md:grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-6"
      >
        <div class="space-y-4">
          <HistorySummary
            :today-total="todayTotal"
            :today-count="todayCount"
            :review-count="reviewCount"
          />

          <TransactionFilterBar
            v-model:filter="filter"
            :filters="filters"
            :review-count="reviewCount"
          />
        </div>

        <TransactionList :groups="groups" :filter="filter" @open="openDetail" />
      </div>
    </div>

    <TransactionDetailSheet
      v-model="detailOpen"
      :selected="selected"
      :meta="meta"
      :busy="busy"
      :confirm-delete="confirmDelete"
      @status="updateSelected"
      @replay="replay"
      @copy="copyRaw"
      @delete="deleteSelected"
    />
  </div>
</template>
