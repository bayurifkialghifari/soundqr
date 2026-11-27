<script setup lang="ts">
import { ArrowRight, ReceiptText } from '@lucide/vue'
import type { Transaction } from '~/lib/types'

defineProps<{ transactions: Transaction[] }>()
</script>

<template>
  <SectionCard label="Terakhir" title="Notifikasi masuk" :padded="false">
    <template #actions>
      <NuxtLink
        to="/riwayat"
        class="flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
      >
        Semua
        <ArrowRight class="size-3.5" />
      </NuxtLink>
    </template>

    <div v-if="transactions.length" class="divide-y divide-hairline">
      <TransactionItem
        v-for="item in transactions"
        :key="item.id"
        :transaction="item"
        dense
        @click="navigateTo('/riwayat')"
      />
    </div>
    <EmptyState
      v-else
      title="Belum ada pembayaran"
      description="Notifikasi pembayaran yang masuk akan muncul di sini setelah diumumkan."
    >
      <template #icon>
        <ReceiptText class="size-5" />
      </template>
      <Button variant="outline" size="sm" @click="navigateTo('/dev')">
        Coba simulator
      </Button>
    </EmptyState>
  </SectionCard>
</template>
