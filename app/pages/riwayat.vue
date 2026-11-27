<script setup lang="ts">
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
    <HistoryHero
      :total="todayTotal"
      :count="todayCount"
      :loading="loading"
      @refresh="refreshAll"
    />

    <div class="relative -mt-10 px-5 pb-8 md:px-8">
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

        <div class="md:pt-10">
          <TransactionList :groups="groups" :filter="filter" @open="openDetail" />
        </div>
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
