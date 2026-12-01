# Changelog

Semua perubahan penting dicatat di sini. Format mengikuti
[Keep a Changelog](https://keepachangelog.com/id/1.1.0/); versi mengikuti SemVer.

## [0.5.6] - 2026-12-01

### Changed
- Pilihan **Jendela anti-repost** kini: Nonaktif (0), 15 detik, 30 detik,
  1 menit, 90 detik, 3 menit, dan 5 menit. Sebelumnya minimal 30 detik.
- Nilai `0` benar-benar mematikan penekanan repost: `isDuplicate()` langsung
  mengembalikan `false` dan `SoundQrConfig` tidak lagi memaksa minimum 5 detik.
- Teks bantuan diperjelas: pembayaran berulang dengan nominal sama selalu
  dicatat dan dibacakan; jendela hanya meredam repost notifikasi yang persis sama.
- Versi aplikasi naik ke 0.5.6 (`versionCode 506`).

## [0.5.5] - 2026-12-01

### Fixed
- Pembayaran berulang dengan nominal dan teks yang sama kini **dicatat dan
  diumumkan semuanya**. Sebelumnya `dedupe_hash` hanya berisi
  `paket|nominal|teks`, sehingga Rp1.000 kedua dan seterusnya dianggap
  transaksi yang sama: dalam 90 detik tidak bunyi dan tidak tercatat, setelah
  90 detik bunyi tetapi tetap tidak masuk riwayat.
- Listener native tidak lagi `return` sebelum `appendEvent` saat mendeteksi
  duplikat. Event tetap ditulis ke spool; hanya suaranya yang diredam.
- Replay notifikasi setelah pembaruan aplikasi dikenali lewat
  `findSameNotification()` (paket, nominal, teks, key, dan waktu posting),
  sehingga tidak menambah baris ganda di riwayat.

### Changed
- Identitas notifikasi menjadi
  `paket|nominal|teks|notification_key|posted_at(detik)` di native
  (`identityHash()`) dan web (`eventHash()`), menggantikan hash berbasis konten.
- Setelan **Jendela anti-duplikat** menjadi **Jendela anti-repost**: hanya
  meredam repost notifikasi yang persis sama, bukan pembayaran berulang.
- Versi aplikasi naik ke 0.5.5 (`versionCode 505`).

## [0.5.4] - 2026-12-01

### Added
- Tombol **Pulihkan sekarang** di Setelan → Sumber notifikasi. Menekannya
  memanggil `rebindListener()` (toggle komponen + rebind) tanpa perlu membuka
  sakelar akses notifikasi di Setelan Android.
- Tombol menampilkan status "Menghubungkan ulang…" dan hanya muncul bila akses
  notifikasi sudah diberikan.
- Toast hasil: berhasil bila `serviceConnected` true, atau petunjuk membuka
  Setelan bila layanan tetap tidak tersambung.

### Changed
- Versi aplikasi naik ke 0.5.4 (`versionCode 504`).

## [0.5.3] - 2026-12-01

### Fixed
- Pembacaan notifikasi tidak lagi berhenti setelah aplikasi ditutup atau
  didiamkan lama. Sebelumnya `onListenerDisconnected()` hanya mencatat log,
  jadi layanan yang dilepas sistem (MIUI, ZUI) tidak pernah dipasang ulang
  sampai aplikasi dibuka.
- Mesin TTS perangkat dibuat ulang saat sistem melepasnya. Sebelumnya satu
  kegagalan init menandai `failed` selamanya dan semua pengumuman senyap
  sampai aplikasi di-restart.
- Setelah `TextToSpeech.speak()` mengembalikan `ERROR`, engine dibangun ulang
  agar pengumuman berikutnya tetap berbunyi.

### Added
- `ListenerGuard`: toggle komponen listener (disable → enable → `requestRebind`)
  seperti sakelar akses notifikasi di Setelan. `requestRebind()` saja diabaikan
  sebagian ROM.
- `ListenerGuardJob`: watchdog `JobScheduler` tiap 15 menit untuk memasang ulang
  listener yang mati tanpa perlu membuka aplikasi.
- `ListenerBootReceiver`: memulihkan listener setelah `BOOT_COMPLETED` dan
  `MY_PACKAGE_REPLACED`; izin `RECEIVE_BOOT_COMPLETED` ditambahkan.
- `MainActivity.onResume()` dan boot aplikasi ikut memulihkan listener.
- `rebindListener()` menunggu sampai 2,5 detik lalu mengembalikan status
  koneksi yang sebenarnya.
- Setelan → Sumber notifikasi membedakan "Aktif" dan "Pulihkan".

### Changed
- Versi aplikasi naik ke 0.5.3 (`versionCode 503`).

## [0.5.2] - 2026-12-01

### Fixed
- Basis data tidak lagi gagal dibuka dengan pesan mentah
  `CapacitorSQLitePlugin: null`. Plugin SQLite tidak dipakai dalam mode
  terenkripsi (`androidIsEncryption: false`), jadi ia tidak lagi membuat
  AndroidKeyStore master key dan `EncryptedSharedPreferences` saat dimuat.
  Berkas prefs yang terpulihkan tanpa kuncinya adalah penyebab error di
  sebagian perangkat.
- Pesan kegagalan basis data kini menjelaskan tindakan yang bisa dilakukan,
  bukan meneruskan teks plugin.
- Mesin TTS perangkat dilacak statusnya. Bila paket suara Indonesia tidak ada,
  aplikasi memakai bahasa bawaan perangkat dan tidak lagi diam setelah
  `setLanguage` gagal.
- Suara neural otomatis dipakai saat perangkat tidak punya suara Indonesia dan
  model sudah diunduh.
- Pemutaran suara neural memakai PCM 16-bit; sebagian tablet menolak PCM float
  sehingga pengumuman senyap.
- Pratinjau suara memberi tahu bila tidak ada yang bisa diputar.

### Added
- `getSpeechStatus()` di plugin `SoundQrNative`: `engineReady`, `indonesian`,
  dan `voiceCount`.
- `speak()` mengembalikan `spoken` supaya JS tahu permintaan benar-benar
  diputar.
- Peringatan di Setelan → Suara saat perangkat tidak punya mesin TTS atau suara
  Indonesia.

### Changed
- `android:allowBackup="false"`. Backup otomatis tidak boleh memulihkan
  `shared_prefs`, SQLite, dan WAL dalam keadaan tidak konsisten.
- Versi aplikasi naik ke 0.5.2 (`versionCode 502`).

## [0.5.1] - 2026-11-28

### Fixed
- Nama merchant dan kota dari QRIS tidak lagi tampil terpotong. Penerbit sering
  memotong nama (25 karakter) dan kota (15 karakter) di dalam payload; onboarding
  dan **Tambah QRIS** kini punya isian nama merchant dan kota untuk tampilan
  aplikasi. Isi QR tetap sama.
- Nama panjang di kartu pratinjau QRIS membungkus dua baris, bukan dipotong satu
  baris.
- Versi aplikasi naik ke 0.5.1 (`versionCode 501`).

## [0.5.0] - 2026-11-28

### Added
- Ikon aplikasi asli dibaca dari Android untuk daftar **Tambah aplikasi** dan
  daftar sumber notifikasi. Ikon disimpan di cache supaya tidak dibaca berulang.

### Changed
- PIN kini mengunci seluruh aplikasi: diminta saat aplikasi dibuka atau kembali
  dari latar belakang, bukan hanya saat membuka Setelan. Notifikasi dan
  pengumuman suara tetap berjalan saat aplikasi terkunci.
- Tombol PIN di Setelan diperlebar dan diberi jarak agar tidak berdesakan.
- Kartu akses notifikasi di onboarding kini membuka setelan akses notifikasi
  Android, sama seperti baris di Setelan.
- Versi aplikasi naik ke 0.5.0 (`versionCode 4`).

## [0.4.0] - 2026-11-28

### Added
- Suara neural Indonesia di perangkat (`sherpa-onnx` + Piper VITS int8). Model
  diunduh sekali (21 MB) dari rilis sherpa-onnx, disimpan di `noBackupFilesDir`,
  lalu dipakai tanpa jaringan.
- Baris **Suara neural Indonesia** di Setelan → Suara: unduh, progres, pilih,
  coba, dan hapus model.
- Mesin neural dimuat lebih awal saat voice neural dipilih agar pengumuman
  pertama tidak menunggu.
- Izin `INTERNET` khusus untuk unduhan model suara; pengumuman tetap offline.

### Changed
- Status baterai hanya memakai `isIgnoringBatteryOptimizations` yang bisa dibaca
  lewat API publik. Sakelar baterai tiap merek tidak lagi ditebak.
- Lembar baterai memakai bahasa netral, membuka detail aplikasi lewat intent
  standar, dan tidak menyebut merek perangkat.
- Ikon peluncur dan layar pembuka disederhanakan: hijau tua, satu tanda QR, dan
  gelombang suara. Warna biru dan teal yang lama dihapus.
- Nilai `tts.engine` lama dibuang saat setelan dimuat.
- Versi aplikasi naik ke 0.4.0 (`versionCode 3`).

### Fixed
- Suara neural tidak lagi terpotong: buffer diisi sebelum pemutaran dan track
  ditunggu sampai habis sebelum dilepas.
- Unduhan model tidak lagi otomatis mengganti suara aktif; bawaan sistem tetap
  menjadi pilihan awal untuk pemasangan baru.

### Removed
- Deteksi AppOps khusus MIUI (`MIUIOP` 10008/10020/10021) dan pintasan autostart.
- Tombol pengecualian optimasi yang tidak bisa diandalkan membuka layar sistem.
  Pengaturan tetap lewat **Batas baterai aplikasi**.

## [0.3.0] - 2026-11-28

### Added
- Lembar **Optimasi baterai** dengan pengecualian optimasi dan pintasan ke
  batas baterai aplikasi. Baris setelan berada tepat setelah akses notifikasi.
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
