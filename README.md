# SoundQR

Soundbox QRIS offline untuk merchant kecil di Indonesia. SoundQR membaca notifikasi
aplikasi pembayaran (DANA, GoPay, ShopeePay, bank, dan lainnya), mengumumkan nominal
yang masuk lewat suara, dan menyimpan riwayat transaksi — semuanya di perangkat,
tanpa internet.

## ❤️ Dukung Project Ini

Jika project ini bermanfaat, dukung pengembangan lebih lanjut:

Saweria: [https://saweria.co/warukunai](https://saweria.co/warukunai) <br>
Clicky: [https://clicky.id/karuhun-developer/soundqr](https://clicky.id/karuhun-developer/soundqr)

Mau custom project? Hubungi [Telegram](https://t.me/bayurifkialgh).

## Kenapa

Merchant yang memakai QRIS sering harus mengecek ponsel setiap kali ada pembayaran.
SoundQR memberi konfirmasi suara instan ("lima puluh ribu rupiah telah diterima") dan
mencocokkan pembayaran dengan nominal QRIS dinamis yang sedang ditagihkan.

## Fitur v1

- Pembacaan notifikasi pembayaran lewat `NotificationListenerService` native.
- Pengumuman nominal dengan TTS sistem Android (opsional Piper neural offline).
- Banyak profil QRIS: unggah gambar, tempel payload, atau pakai demo.
- QRIS statis → dinamis dengan nominal dan biaya (fixed / persen).
- Kasir: keypad nominal, QR layar penuh, pencocokan tagihan, antrean tinjauan.
- Riwayat transaksi, ekspor JSON/CSV, PIN untuk melindungi setelan.
- Sepenuhnya offline. APK rilis tidak meminta izin `INTERNET`.

## Mulai

```bash
npm install
npm run dev          # web preview di http://localhost:3000
npm test             # unit test parser, QRIS, terbilang
npm run typecheck
npm run generate     # build SPA ke .output/public
npm run cap:sync     # generate + sync ke Android
```

Build Android butuh JDK 21 dan Android SDK. Lihat [docs/android.md](docs/android.md).

## Struktur

```
app/
  components/        atom → molecule → organism
  composables/       useApp, useQris, useTts, useSpool, useTransactions, useSecurity
  layouts/           default (dengan bottom nav) dan plain
  lib/
    db/              schema, koneksi SQLite, repository
    notif/           parser notifikasi + template
    qris/            TLV, CRC16, parse, konversi statis→dinamis, scan gambar
    tts/             terbilang + perakit kalimat
  pages/             onboarding, kasir, riwayat, setelan/*, dev
shared/              template notifikasi + fixture (dipakai JS dan Android)
android/             project Capacitor native
docs/                dokumentasi fitur dan keputusan teknis
```

## Prinsip

1. **Offline dulu.** Tidak ada CDN, font web, telemetri, atau akun.
2. **Data milik pengguna.** SQLite lokal, ekspor manual, tanpa sinkronisasi.
3. **Jujur soal batasan.** QRIS dinamis bukan bukti pembayaran; status lunas berasal
   dari notifikasi aplikasi pembayaran.
4. **Anti-slop.** Antarmuka seperti struk kasir: kertas, tinta, garis tipis, angka
   tabular. Lihat [docs/design.md](docs/design.md).

## Lisensi & kredit

- Konversi QRIS statis→dinamis diadaptasi dari [verssache/qris-dinamis](https://github.com/verssache/qris-dinamis) (MIT).
- Pola pembacaan notifikasi terinspirasi [karuhun-developer/android-notification-forwarder](https://github.com/karuhun-developer/android-notification-forwarder).
- QR encode: `qrcode` (MIT). QR decode: `jsQR` (Apache-2.0).
- Kerangka: Nuxt, Capacitor, Tailwind CSS, shadcn-vue.
