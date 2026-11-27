# Changelog

Semua perubahan penting dicatat di sini. Format mengikuti
[Keep a Changelog](https://keepachangelog.com/id/1.1.0/); versi mengikuti SemVer.

## [Unreleased]

### Added
- Aplikasi Nuxt 4 SPA + Capacitor 8 dengan hash routing untuk Android.
- Onboarding 3 langkah: izin notifikasi, sumber, QRIS (unggah/tempel/demo).
- Kasir: keypad nominal, preset cepat, biaya fixed/persen, QR dinamis, layar penuh.
- Profil QRIS ganda, QRIS utama, unggah gambar (jsQR), tempel payload, bagikan PNG.
- Konversi QRIS statis→dinamis (TLV, CRC16, validasi) di TypeScript.
- Parser notifikasi 10 aplikasi + regex kustom, deteksi arah masuk/keluar, OTP.
- Dedupe hash + jendela waktu, ambang sensitivitas, antrean tinjauan.
- Pencocokan pembayaran dengan tagihan QRIS dinamis.
- TTS: terbilang Indonesia, template kalimat, kecepatan/nada/volume, pratinjau.
- Riwayat transaksi + detail + putar ulang + tandai lunas/abaikan/hapus.
- Setelan sumber, suara, QRIS, keamanan PIN (PBKDF2), data & cadangan, tentang.
- Simulator notifikasi (`/dev`) dengan fixture dan spool native.
- Penyimpanan SQLite (`@capacitor-community/sqlite`) dengan migrasi dan repository.
- Ekspor JSON/CSV dan reset data dengan konfirmasi.
- Unit test untuk parser, QRIS, dan terbilang (52 test).
- Smoke test browser via Playwright.

### Changed
- Desain diubah ke **bento kasir** mengikuti `DESIGN.md`: token `--brand`,
  `--surface-strong`, `--ink-soft`, radius kartu 20px, dan primitif `BentoGrid`,
  `BentoTile`, `TileLabel`, `TileValue`, `StatusDot`, `QrisBadge`.
- Onboarding, kasir, QRIS saya, riwayat, dan setelan memakai komposisi bento
  dengan satu hero per layar dan maksimal satu kartu terbalik.
- Halaman dipecah mengikuti atomic design: page < 150 baris, logic pindah ke
  composable per layar, markup domain pindah ke organism.
- `kasir`, `riwayat`, `onboarding`, `dev`, dan seluruh halaman `setelan/*`
  memakai organism baru (`CashierAmountPad`, `TransactionDetailSheet`,
  `OnboardingQris`, `ParseResultCard`, `SourceList`, `QrisProfileList`, dan lain-lain).

### Fixed
- Inisialisasi jeep-sqlite di web (custom element + wasm) dan pemuatan `sql.js` 1.11.0.
- Transaksi database tidak lagi nested di web/native (`withTransaction`).
- QR canvas tidak lagi terpotong karena inline style dari `qrcode`.
- Header tidak lagi kehilangan padding atas akibat `.safe-top`.
- Kontras switch nonaktif ditingkatkan.

### Security
- PIN setelan disimpan sebagai hash PBKDF2 + salt, dengan batas percobaan.
- Tidak ada izin `INTERNET` pada rencana manifest rilis.
