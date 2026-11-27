<script setup lang="ts">
defineProps<{ busy: boolean }>()

const open = defineModel<boolean>({ default: false })
const resetWord = defineModel<string>('resetWord', { default: '' })

const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <SheetModal
    v-model="open"
    title="Reset semua data"
    description="Seluruh transaksi, QRIS, sumber, dan PIN dihapus permanen."
  >
    <div class="space-y-3">
      <div class="rounded-lg border border-danger/30 bg-danger-soft/60 p-3 text-[11.5px] leading-5 text-danger">
        Tindakan ini tidak bisa dibatalkan. Ekspor cadangan terlebih dahulu bila data masih
        dibutuhkan.
      </div>
      <div>
        <label class="micro-label mb-1.5 block" for="reset-word">Ketik HAPUS</label>
        <Input id="reset-word" v-model="resetWord" placeholder="HAPUS" class="font-mono uppercase" />
      </div>
      <Button
        variant="destructive"
        class="w-full"
        :disabled="busy || resetWord.trim().toUpperCase() !== 'HAPUS'"
        @click="emit('confirm')"
      >
        Hapus semua data
      </Button>
      <Button variant="outline" class="w-full" @click="open = false">Batal</Button>
    </div>
  </SheetModal>
</template>
