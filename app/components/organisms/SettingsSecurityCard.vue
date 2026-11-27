<script setup lang="ts">
import { KeyRound } from '@lucide/vue'

defineProps<{
  hasPin: boolean
  isUnlocked: boolean
}>()

const emit = defineEmits<{ lock: [] }>()
</script>

<template>
  <BentoTile padding="sm" class="flex min-h-[96px] flex-col justify-between border-0 shadow-card">
    <div class="flex items-center justify-between">
      <KeyRound class="size-4" :class="hasPin ? 'text-paid' : 'text-muted-foreground'" />
      <StatusDot :tone="hasPin ? 'paid' : 'neutral'">
        {{ hasPin ? 'Aktif' : 'Terbuka' }}
      </StatusDot>
    </div>
    <div>
      <p class="text-[13px] font-semibold">Keamanan</p>
      <div class="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
        <NuxtLink
          to="/setelan/keamanan"
          class="underline underline-offset-2 hover:text-foreground"
        >
          {{ hasPin ? 'Ubah PIN' : 'Aktifkan PIN' }}
        </NuxtLink>
        <button
          v-if="hasPin && isUnlocked"
          type="button"
          class="font-medium text-foreground"
          @click="emit('lock')"
        >
          Kunci
        </button>
      </div>
    </div>
  </BentoTile>
</template>
