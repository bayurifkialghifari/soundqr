<script setup lang="ts">
const props = defineProps<{
  todayTotal: number
  todayCount: number
  reviewCount: number
}>()

const average = computed(() =>
  props.todayCount > 0 ? Math.round(props.todayTotal / props.todayCount) : 0
)
</script>

<template>
  <section class="rounded-card bg-surface p-4 shadow-float">
    <p class="micro-label">Masuk hari ini</p>
    <Money :amount="todayTotal" size="xl" class="mt-1" />
    <p class="mt-1 text-[10.5px] text-muted-foreground">
      {{ todayCount }} transaksi terbaca
    </p>

    <div class="mt-3 grid grid-cols-2 gap-2">
      <div class="rounded-xl bg-raised/50 px-3 py-2.5">
        <p class="micro-label">Rata-rata</p>
        <Money :amount="average" size="sm" class="mt-0.5" />
      </div>
      <div class="rounded-xl bg-raised/50 px-3 py-2.5">
        <p class="micro-label">Perlu tinjau</p>
        <p class="mt-0.5 text-[13px] font-semibold">
          {{ reviewCount > 0 ? `${reviewCount} notifikasi` : 'Tidak ada' }}
        </p>
      </div>
    </div>
  </section>
</template>
