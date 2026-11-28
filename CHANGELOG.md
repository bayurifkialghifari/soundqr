# Changelog

Semua perubahan penting dicatat di sini. Format mengikuti
[Keep a Changelog](https://keepachangelog.com/id/1.1.0/); versi mengikuti SemVer.

## [0.3.0] - 2026-11-28

### Added
- Lembar **Optimasi baterai** dengan tiga pemeriksaan terpisah: pengecualian Doze,
  batas baterai OEM, dan autostart. Baris setelan berada tepat setelah akses notifikasi.
- Deteksi `MIUIOP` lewat AppOps untuk Xiaomi/Redmi/POCO. Status menampilkan
  “Dibatasi” atau “Periksa”, tidak pernah hijau saat sistem masih membatasi.
- Pintasan ke layar baterai dan autostart MIUI, dengan fallback ke detail aplikasi.
- Pemilih suara pengumuman dari daftar voice offline mesin TTS perangkat.
- Preset karakter suara: Normal, Berat, dan Ringan (kecepatan + nada).
- Pemulihan listener: `requestRebind()` saat aplikasi kembali aktif, dan penangkapan
  notifikasi aktif (`getActiveNotifications()`) saat listener tersambung lagi.
- Ikon peluncur adaptif dan layar pembuka baru dari mark `AppLogo`, dirender lewat
  `scripts/render-icons.mjs`.

### Changed
- `TtsSettings.engine` diganti `voice: string | null`; nilai lama `piper`/`system`
  dimigrasikan menjadi `null` saat setelan dimuat.
- Voice yang butuh jaringan selalu disembunyikan agar aplikasi tetap offline.
- Label “Cengkreng sebelum pengumuman” menjadi “Suara sebelum pengumuman”.
- Versi aplikasi naik ke 0.3.0 (`versionCode 2`).

### Removed
- Pilihan mesin “Piper” yang hanya label tanpa mesin suara.

## [0.2.0] - 2026-11-27

### Added
- Riwayat versi di Tentang SoundQR, dibaca langsung dari `CHANGELOG.md`.
- Ikon berwarna di daftar setelan untuk membedakan kelompok menu.
- Logo brand lokal (DANA, GoPay, ShopeePay, OVO, BCA, Mandiri, BRI, Jago, SeaBank)
  di riwayat dan sumber notifikasi.

### Changed
- Arah desain baru **QRIS Bisnis**: gradasi biru → teal, kartu putih, aksen
  oranye, dan halaman abu muda.
- Onboarding 3 langkah dengan ilustrasi SVG, tanpa tombol demo atau tempel kode.
- Kasir memakai hero total hari ini, aksi cepat QRIS statis/dinamis, dan keypad
  yang lebih ringkas.
- Layar QRIS memakai satu tampilan untuk mode statis dan dinamis, lengkap dengan
  hitung mundur dan tombol perbarui.
- Riwayat memakai ringkasan gradasi, filter oranye, dan kartu per hari.
- Setelan memakai hero gradasi dengan kartu merchant yang menumpuk.
- Versi aplikasi naik ke 0.2.0.

### Removed
- Catatan teknis berulang di kasir dan layar QR.
- Footer “Offline by design” di halaman setelan.
- Kartu “Pratinjau web” di kasir.

## [0.1.0] - 2026-11-20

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
- Desain awal **bento kasir**: token `--brand`, `--surface-strong`, `--ink-soft`,
  radius kartu 20px, dan primitif `BentoGrid`, `BentoTile`, `TileLabel`,
  `TileValue`, `StatusDot`, `QrisBadge`.
- Halaman dipecah mengikuti atomic design: page < 150 baris, logic pindah ke
  composable per layar, markup domain pindah ke organism.

### Fixed
- Inisialisasi jeep-sqlite di web (custom element + wasm) dan pemuatan `sql.js` 1.11.0.
- Transaksi database tidak lagi nested di web/native (`withTransaction`).
- QR canvas tidak lagi terpotong karena inline style dari `qrcode`.
- Header tidak lagi kehilangan padding atas akibat `.safe-top`.
- Kontras switch nonaktif ditingkatkan.

### Security
- PIN setelan disimpan sebagai hash PBKDF2 + salt, dengan batas percobaan.
- Tidak ada izin `INTERNET` pada rencana manifest rilis.
