<script setup lang="ts">
import { ShieldCheck, WifiOff } from '@lucide/vue'
</script>

<template>
  <div>
    <h1 class="mt-5 text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance">
      Terima pembayaran, dengar konfirmasinya.
    </h1>
    <p class="mt-2.5 text-[13px] leading-6 text-muted-foreground">
      SoundQR membaca notifikasi aplikasi pembayaran, lalu mengumumkan nominal yang masuk.
    </p>

    <BentoGrid class="mt-6">
      <BentoTile span="hero" tone="dark" padding="md" class="flex min-h-[200px] flex-col justify-between">
        <div class="flex items-center justify-between gap-3">
          <TileLabel invert>Notifikasi masuk</TileLabel>
          <span class="rounded-full bg-paper/10 px-2 py-0.5 text-[10px] font-medium text-paper/70">
            DANA
          </span>
        </div>

        <div>
          <Money :amount="50000" size="display" />
          <p class="mt-1 text-[11.5px] text-paper/60">QRIS · Budi</p>
        </div>

        <div class="flex items-center gap-3 rounded-xl bg-paper/10 px-3 py-2.5">
          <div class="soundwave">
            <span class="soundbar" />
            <span class="soundbar" />
            <span class="soundbar" />
          </div>
          <p class="text-[12px] leading-4 text-paper/85">
            “Lima puluh ribu rupiah telah diterima.”
          </p>
        </div>
      </BentoTile>

      <BentoTile padding="sm" class="flex min-h-[96px] flex-col justify-between">
        <WifiOff class="size-4 text-paid" />
        <div>
          <p class="text-[13px] font-semibold">Offline</p>
          <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">Tanpa akun atau server</p>
        </div>
      </BentoTile>

      <BentoTile padding="sm" class="flex min-h-[96px] flex-col justify-between">
        <ShieldCheck class="size-4 text-paid" />
        <div>
          <p class="text-[13px] font-semibold">Hanya pembayaran</p>
          <p class="mt-0.5 text-[11px] leading-4 text-muted-foreground">OTP dan promo diabaikan</p>
        </div>
      </BentoTile>
    </BentoGrid>
  </div>
</template>
