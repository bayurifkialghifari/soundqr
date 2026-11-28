<script setup lang="ts">
import { BatteryCharging, RefreshCw, Rocket, ShieldCheck } from '@lucide/vue'
import { batteryState } from '~/lib/battery'

const { status } = useApp()
const { open, hide, exempt, batterySaver, autostart, recheck } = useBatteryAccess()

const state = computed(() => batteryState(status.value))
const isMiui = computed(() => status.value.oem === 'MIUI')
</script>

<template>
  <SheetModal
    v-model="open"
    title="Optimasi baterai"
    description="Android dan MIUI punya dua sakelar berbeda. Keduanya harus terbuka."
  >
    <div class="space-y-3">
      <div class="flex items-start gap-3 rounded-card bg-surface px-4 py-3.5 shadow-card">
        <span
          class="grid size-9 shrink-0 place-items-center rounded-xl"
          :class="state.tone === 'paid' ? 'bg-paid-soft text-paid' : 'bg-review-soft text-review'"
        >
          <ShieldCheck class="size-4" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-[12.5px] font-medium">Status saat ini</p>
          <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">{{ state.hint }}</p>
        </div>
        <StatusPill :tone="state.tone" dot>{{ state.label }}</StatusPill>
      </div>

      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-card bg-surface px-4 py-3 text-left shadow-card"
        @click="exempt"
      >
        <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-soft text-blue">
          <BatteryCharging class="size-4" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-[12.5px] font-medium">Pengecualian optimasi</span>
          <span class="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
            Supaya Doze tidak menidurkan SoundQR.
          </span>
        </span>
        <StatusPill :tone="status.batteryExempt ? 'paid' : 'review'" dot>
          {{ status.batteryExempt ? 'Selesai' : 'Atur' }}
        </StatusPill>
      </button>

      <button
        v-if="isMiui"
        type="button"
        class="flex w-full items-center gap-3 rounded-card bg-surface px-4 py-3 text-left shadow-card"
        @click="batterySaver"
      >
        <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-review-soft text-review">
          <BatteryCharging class="size-4" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-[12.5px] font-medium">Batas baterai MIUI</span>
          <span class="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
            Pilih “Tidak ada batasan” untuk SoundQR.
          </span>
        </span>
        <StatusPill
          :tone="status.backgroundUnrestricted === true ? 'paid' : 'review'"
          dot
        >
          {{
            status.backgroundUnrestricted === true
              ? 'Selesai'
              : status.backgroundUnrestricted === false
                ? 'Dibatasi'
                : 'Periksa'
          }}
        </StatusPill>
      </button>

      <button
        v-if="isMiui"
        type="button"
        class="flex w-full items-center gap-3 rounded-card bg-surface px-4 py-3 text-left shadow-card"
        @click="autostart"
      >
        <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
          <Rocket class="size-4" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-[12.5px] font-medium">Autostart</span>
          <span class="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
            Agar listener hidup lagi setelah ditutup sistem.
          </span>
        </span>
        <StatusPill :tone="status.autostartAllowed === true ? 'paid' : 'review'" dot>
          {{
            status.autostartAllowed === true
              ? 'Selesai'
              : status.autostartAllowed === false
                ? 'Mati'
                : 'Periksa'
          }}
        </StatusPill>
      </button>

      <p class="px-1 text-[10.5px] leading-4 text-muted-foreground">
        Setelah mengubah pengaturan, kembali ke SoundQR lalu tekan Cek ulang.
      </p>

      <Button class="w-full" variant="outline" @click="recheck">
        <RefreshCw class="size-4" />
        Cek ulang
      </Button>
      <Button class="w-full" variant="ghost" @click="hide">Tutup</Button>
    </div>
  </SheetModal>
</template>
