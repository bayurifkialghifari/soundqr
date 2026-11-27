<script setup lang="ts">
import { ArrowRight, ReceiptText } from '@lucide/vue'
import type { Transaction } from '~/lib/types'

defineProps<{ transactions: Transaction[] }>()
</script>

<template>
  <section class="overflow-hidden rounded-card bg-surface shadow-card">
    <div class="flex items-center justify-between px-4 pt-4">
      <div>
        <TileLabel>Terakhir</TileLabel>
        <h2 class="mt-0.5 text-[15px] font-semibold tracking-tight">Transaksi terakhir</h2>
      </div>
      <NuxtLink
        to="/riwayat"
        class="flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
      >
        Semua
        <ArrowRight class="size-3.5" />
      </NuxtLink>
    </div>

    <div v-if="transactions.length" class="mt-2 divide-y divide-hairline">
      <TransactionItem
        v-for="item in transactions"
        :key="item.id"
        :transaction="item"
        dense
        @click="navigateTo('/riwayat')"
      />
    </div>

    <div v-else class="flex flex-col items-center px-4 py-6 text-center">
      <ReceiptText class="size-5 text-muted-foreground" />
      <p class="mt-2 text-[13px] font-medium">Belum ada pembayaran</p>
      <p class="mt-1 max-w-[16rem] text-[11.5px] leading-4 text-muted-foreground">
        Notifikasi pembayaran yang masuk akan muncul di sini.
      </p>
      <Button variant="outline" size="sm" class="mt-3" @click="navigateTo('/dev')">
        Coba simulator
      </Button>
    </div>
  </section>
</template>
