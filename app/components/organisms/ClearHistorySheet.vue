<script setup lang="ts">
import { Trash } from '@lucide/vue'

defineProps<{ busy: boolean }>()

const open = defineModel<boolean>({ default: false })

const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <SheetModal
    v-model="open"
    title="Hapus riwayat?"
    description="Transaksi dan tagihan QRIS akan dihapus. QRIS merchant dan setelan tetap ada."
  >
    <div class="space-y-3">
      <Button variant="destructive" class="w-full" :disabled="busy" @click="emit('confirm')">
        <Trash class="size-4" />
        Hapus riwayat
      </Button>
      <Button variant="outline" class="w-full" @click="open = false">Batal</Button>
    </div>
  </SheetModal>
</template>
