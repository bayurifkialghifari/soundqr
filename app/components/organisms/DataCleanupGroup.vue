<script setup lang="ts">
import { Trash, TriangleExclamationPoint } from '@lucide/vue'

const emit = defineEmits<{ clear: []; reset: [] }>()
</script>

<template>
  <SettingsGroup label="Pembersihan">
    <SettingRow
      :clickable="true"
      label="Hapus riwayat transaksi"
      description="QRIS dan setelan tetap disimpan"
      tone="review"
      @click="emit('clear')"
    >
      <template #icon><Trash class="size-4" /></template>
    </SettingRow>
    <SettingRow
      :clickable="true"
      danger
      label="Reset semua data"
      description="Tidak bisa dibatalkan"
      @click="emit('reset')"
    >
      <template #icon><TriangleExclamationPoint class="size-4" /></template>
    </SettingRow>
  </SettingsGroup>
</template>
