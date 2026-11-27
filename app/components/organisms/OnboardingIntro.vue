<script setup lang="ts">
import { ShieldCheck, WifiOff } from '@lucide/vue'
</script>

<template>
  <div>
    <h1 class="mt-4 text-[27px] leading-[1.15] font-semibold tracking-tight text-balance">
      Suara konfirmasi pembayaran, langsung di perangkat.
    </h1>
    <p class="mt-3 text-[13.5px] leading-6 text-muted-foreground">
      SoundQR membaca notifikasi aplikasi pembayaran, lalu mengumumkan nominal yang masuk. Tidak
      ada data yang dikirim keluar.
    </p>

    <div class="mt-6 space-y-2.5">
      <div class="flex items-start gap-3 rounded-xl border border-hairline bg-surface p-3.5">
        <WifiOff class="mt-0.5 size-4 shrink-0 text-paid" />
        <div>
          <p class="text-[13px] font-medium">Sepenuhnya offline</p>
          <p class="mt-0.5 text-[12px] leading-5 text-muted-foreground">
            Tanpa akun, server, atau sinkronisasi cloud.
          </p>
        </div>
      </div>
      <div class="flex items-start gap-3 rounded-xl border border-hairline bg-surface p-3.5">
        <ShieldCheck class="mt-0.5 size-4 shrink-0 text-paid" />
        <div>
          <p class="text-[13px] font-medium">Hanya notifikasi pembayaran</p>
          <p class="mt-0.5 text-[12px] leading-5 text-muted-foreground">
            Pesan OTP, promo, dan transaksi keluar diabaikan otomatis.
          </p>
        </div>
      </div>
    </div>

    <div class="mt-6 rounded-xl border border-dashed border-hairline p-4">
      <p class="micro-label">Contoh pengumuman</p>
      <div class="mt-2 flex items-center gap-3">
        <div class="soundwave">
          <span class="soundbar" />
          <span class="soundbar" />
          <span class="soundbar" />
        </div>
        <p class="text-[15px] font-medium">“Lima puluh ribu rupiah telah diterima.”</p>
      </div>
    </div>
  </div>
</template>
