<script setup lang="ts">
import { Database } from '@lucide/vue'

const {
  hasPin,
  sheetOpen,
  mode,
  stageTitle,
  stageHint,
  error,
  busy,
  pinKey,
  init,
  openFlow,
  onComplete,
  lockNow,
} = useSecuritySettings()

onMounted(init)
</script>

<template>
  <div>
    <SubpageHero
      eyebrow="Setelan"
      title="Keamanan"
      subtitle="PIN opsional untuk membuka aplikasi."
      back="/setelan"
    />

    <div
      class="relative -mt-10 space-y-5 px-5 pb-8 md:mt-0 md:grid md:grid-cols-2 md:items-start md:gap-5 md:space-y-0 md:px-8"
    >
      <SecurityStatusCard
        :has-pin="hasPin"
        @enable="openFlow('enable')"
        @change="openFlow('change')"
        @lock="lockNow"
        @disable="openFlow('disable')"
      />

      <div class="space-y-5">
        <SettingsGroup label="Catatan">
          <div class="px-4 py-3.5">
            <p class="text-[12px] leading-5 text-muted-foreground">
              PIN disimpan sebagai hash PBKDF2 di perangkat. Tidak ada pemulihan PIN: jika lupa,
              satu-satunya cara adalah menghapus seluruh data SoundQR dari halaman Data & cadangan.
            </p>
          </div>
          <SettingRow
            to="/setelan/data"
            label="Buka Data & cadangan"
            description="Ekspor dulu sebelum reset"
            tone="blue"
          >
            <template #icon><Database class="size-4" /></template>
          </SettingRow>
        </SettingsGroup>

        <p class="px-1 text-[10.5px] leading-4 text-muted-foreground">
          PIN diminta setiap aplikasi dibuka atau setelah ditinggalkan. Notifikasi dan pengumuman
          suara tetap berjalan saat aplikasi terkunci.
        </p>
      </div>
    </div>

    <SecurityPinSheet
      v-model="sheetOpen"
      :mode="mode"
      :stage-title="stageTitle"
      :stage-hint="stageHint"
      :error="error"
      :busy="busy"
      :pin-key="pinKey"
      @complete="onComplete"
    />
  </div>
</template>
