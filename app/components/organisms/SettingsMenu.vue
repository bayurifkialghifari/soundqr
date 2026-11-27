<script setup lang="ts">
import { BellRing, Bug, Database, Info, KeyRound, Lock, QrCode, ReceiptText, Volume2 } from '@lucide/vue'
import type { AppSettings, SystemStatus } from '~/lib/types'

defineProps<{
  settings: AppSettings
  status: SystemStatus
  profilesCount: number
  reviewCount: number
  hasPin: boolean
  isUnlocked: boolean
}>()

const emit = defineEmits<{ lock: [] }>()
</script>

<template>
  <SettingsGroup label="Notifikasi">
    <SettingRow
      to="/setelan/sumber"
      label="Sumber notifikasi"
      description="Aplikasi pembayaran yang dipantau"
    >
      <template #icon><BellRing class="size-4" /></template>
      <template #value>
        <StatusPill tone="neutral">{{ status.listenerEnabled ? 'Aktif' : 'Mati' }}</StatusPill>
      </template>
    </SettingRow>
    <SettingRow
      to="/setelan/suara"
      label="Suara & pengumuman"
      description="Template kalimat dan kecepatan"
    >
      <template #icon><Volume2 class="size-4" /></template>
      <template #value>
        <span class="text-[11.5px] text-muted-foreground">
          {{ settings.tts.engine === 'piper' ? 'Piper' : 'Sistem' }}
        </span>
      </template>
    </SettingRow>
  </SettingsGroup>

  <SettingsGroup label="QRIS">
    <SettingRow
      to="/setelan/qris"
      label="QRIS saya"
      description="Unggah, atur utama, dan validasi"
    >
      <template #icon><QrCode class="size-4" /></template>
      <template #value>
        <span class="text-[11.5px] text-muted-foreground">{{ profilesCount }} tersimpan</span>
      </template>
    </SettingRow>
  </SettingsGroup>

  <SettingsGroup label="Riwayat & keamanan">
    <SettingRow
      to="/riwayat"
      label="Riwayat pembayaran"
      description="Notifikasi masuk dan antrean tinjau"
    >
      <template #icon><ReceiptText class="size-4" /></template>
      <template #value>
        <StatusPill v-if="reviewCount > 0" tone="review">{{ reviewCount }} tinjau</StatusPill>
      </template>
    </SettingRow>
    <SettingRow to="/setelan/keamanan" label="Keamanan" description="PIN dan kunci setelan">
      <template #icon><KeyRound class="size-4" /></template>
      <template #value>
        <span class="text-[11.5px] text-muted-foreground">{{ hasPin ? 'PIN aktif' : 'Tanpa PIN' }}</span>
      </template>
    </SettingRow>
    <SettingRow
      v-if="hasPin && isUnlocked"
      :clickable="true"
      label="Kunci sekarang"
      description="Minta PIN sebelum membuka setelan"
      @click="emit('lock')"
    >
      <template #icon><Lock class="size-4" /></template>
    </SettingRow>
    <SettingRow
      to="/setelan/data"
      label="Data & cadangan"
      description="Ekspor, bersihkan, dan reset"
    >
      <template #icon><Database class="size-4" /></template>
    </SettingRow>
  </SettingsGroup>

  <SettingsGroup label="Lainnya">
    <SettingRow to="/dev" label="Simulator notifikasi" description="Uji parsing dan suara">
      <template #icon><Bug class="size-4" /></template>
    </SettingRow>
    <SettingRow to="/setelan/tentang" label="Tentang SoundQR" description="Versi, lisensi, dan catatan offline">
      <template #icon><Info class="size-4" /></template>
      <template #value>
        <span class="font-mono text-[11px] text-muted-foreground">0.1.0</span>
      </template>
    </SettingRow>
  </SettingsGroup>
</template>
