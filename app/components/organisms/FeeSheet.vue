<script setup lang="ts">
import { Check } from '@lucide/vue'

defineProps<{
  feeType: 'none' | 'fixed' | 'percentage'
  feeValue: number
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  select: [type: 'none' | 'fixed' | 'percentage', value?: number]
}>()

const options = [
  { type: 'none' as const, value: 0, label: 'Tanpa biaya' },
  { type: 'fixed' as const, value: 1000, label: 'Biaya tetap Rp1.000' },
  { type: 'percentage' as const, value: 2, label: 'Persentase 2%' },
]
</script>

<template>
  <SheetModal
    v-model="open"
    title="Biaya layanan"
    description="Opsional. Tip atau biaya tambahan yang ikut ditagihkan saat pelanggan memindai."
  >
    <div class="space-y-2">
      <button
        v-for="option in options"
        :key="option.type"
        type="button"
        class="flex w-full items-center justify-between rounded-lg border px-3.5 py-3 text-left"
        :class="feeType === option.type ? 'border-ink bg-raised/60' : 'border-hairline'"
        @click="emit('select', option.type, option.value)"
      >
        <span class="text-[13px] font-medium">{{ option.label }}</span>
        <Check v-if="feeType === option.type" class="size-4 text-paid" />
      </button>
      <p class="pt-1 text-[11.5px] leading-4 text-muted-foreground">
        Biaya ini ditulis di dalam QRIS, bukan dipotong SoundQR. Sebagian akuirer menolak biaya
        tambahan; uji dulu dengan nominal kecil.
      </p>
    </div>
  </SheetModal>
</template>
