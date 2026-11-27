<script setup lang="ts">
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
    <AppHeader
      title="Keamanan"
      eyebrow="Setelan"
      subtitle="PIN opsional untuk melindungi pengaturan."
      back="/setelan"
      sticky
    />

    <div class="space-y-6 px-5 pt-3 pb-4">
      <SecurityStatusCard
        :has-pin="hasPin"
        @enable="openFlow('enable')"
        @change="openFlow('change')"
        @lock="lockNow"
        @disable="openFlow('disable')"
      />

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
        />
      </SettingsGroup>

      <p class="px-1 text-[10.5px] leading-4 text-muted-foreground">
        Sesi PIN berakhir saat aplikasi ditutup total. Layar kasir dan pengumuman suara tetap
        berjalan tanpa PIN.
      </p>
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
