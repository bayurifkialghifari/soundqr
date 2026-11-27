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
  <section class="relative overflow-hidden rounded-hero bg-brand-gradient p-4 shadow-float">
    <span class="absolute -top-16 -right-10 size-44 rounded-full bg-white/10" aria-hidden="true" />
    <span class="absolute -bottom-20 -left-12 size-48 rounded-full bg-white/5" aria-hidden="true" />

    <div class="relative flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[10px] font-semibold tracking-[0.14em] text-white/60 uppercase">
          Masuk hari ini
        </p>
        <Money :amount="todayTotal" size="xl" class="mt-1 text-white" />
        <p class="mt-1 text-[10.5px] text-white/70">
          {{ todayCount }} transaksi terbaca
        </p>
      </div>

      <span class="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-medium text-white">
        {{ reviewCount > 0 ? `${reviewCount} perlu tinjau` : 'Semua beres' }}
      </span>
    </div>

    <div class="relative mt-4 grid grid-cols-2 gap-2">
      <div class="rounded-xl bg-white/10 px-3 py-2">
        <p class="text-[9px] font-semibold tracking-[0.1em] text-white/55 uppercase">Rata-rata</p>
        <Money :amount="average" size="sm" class="mt-0.5 text-white" />
      </div>
      <div class="rounded-xl bg-white/10 px-3 py-2">
        <p class="text-[9px] font-semibold tracking-[0.1em] text-white/55 uppercase">Perlu tinjau</p>
        <p class="mt-0.5 text-[13px] font-semibold text-white">
          {{ reviewCount > 0 ? `${reviewCount} notifikasi` : 'Tidak ada' }}
        </p>
      </div>
    </div>
  </section>
</template>
