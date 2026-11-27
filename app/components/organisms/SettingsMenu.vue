<script setup lang="ts">
import { BellRing, Bug, Database, Info, QrCode, ReceiptText, Volume2 } from '@lucide/vue'
import { appVersion } from '~/lib/changelog'
import type { AppSettings, SystemStatus } from '~/lib/types'

defineProps<{
  settings: AppSettings
  status: SystemStatus
  profilesCount: number
  reviewCount: number
}>()
</script>

<template>
  <SettingsGroup label="Notifikasi">
    <SettingRow
      to="/setelan/sumber"
      label="Sumber notifikasi"
      description="Aplikasi pembayaran yang dipantau"
      tone="cta"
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
      tone="brand"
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
      tone="blue"
    >
      <template #icon><QrCode class="size-4" /></template>
      <template #value>
        <span class="text-[11.5px] text-muted-foreground">{{ profilesCount }} tersimpan</span>
      </template>
    </SettingRow>
  </SettingsGroup>

  <SettingsGroup label="Riwayat & data">
    <SettingRow
      to="/riwayat"
      label="Riwayat pembayaran"
      description="Notifikasi masuk dan antrean tinjau"
      tone="paid"
    >
      <template #icon><ReceiptText class="size-4" /></template>
      <template #value>
        <StatusPill v-if="reviewCount > 0" tone="review">{{ reviewCount }} tinjau</StatusPill>
      </template>
    </SettingRow>
    <SettingRow
      to="/setelan/data"
      label="Data & cadangan"
      description="Ekspor, bersihkan, dan reset"
      tone="violet"
    >
      <template #icon><Database class="size-4" /></template>
    </SettingRow>
  </SettingsGroup>

  <SettingsGroup label="Lainnya">
    <SettingRow
      to="/dev"
      label="Simulator notifikasi"
      description="Uji parsing dan suara"
      tone="cta"
    >
      <template #icon><Bug class="size-4" /></template>
    </SettingRow>
    <SettingRow
      to="/setelan/tentang"
      label="Tentang SoundQR"
      description="Versi, lisensi, dan catatan offline"
      tone="blue"
    >
      <template #icon><Info class="size-4" /></template>
      <template #value>
        <span class="font-mono text-[11px] text-muted-foreground">{{ appVersion }}</span>
      </template>
    </SettingRow>
  </SettingsGroup>
</template>
