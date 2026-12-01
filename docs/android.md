# Android

## Prasyarat

- Node 24+, npm 11+
- JDK 21 (`C:\Users\bayur\.jdks\temurin-21.0.7+6`)
- Android SDK (`C:\Users\bayur\AppData\Local\Android\Sdk`), platform android-36
- Perangkat/emulator Android 8+ (API 26+)

`android/local.properties` harus menunjuk SDK:

```properties
sdk.dir=C:\\Users\\bayur\\AppData\\Local\\Android\\Sdk
```

## Alur build

```bash
npm run generate
npx cap sync android
cd android
gradlew.bat assembleDebug     # untuk pengujian, kunci debug
gradlew.bat assembleRelease   # untuk dibagikan, kunci rilis
```

Atau `npm run android:debug`.

- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Rilis: `android/app/build/outputs/apk/release/app-release.apk`

`npm run release:apk` menyalin APK yang ada ke `release/` dengan nama
`SoundQR-v<versi>.apk`, menulis `SHA256SUMS.txt`, dan menolak bila versi APK
tidak sama dengan `package.json`.

## Kunci rilis

APK rilis ditandatangani kunci milik proyek, bukan kunci debug Android.

| Berkas | Isi |
| --- | --- |
| `android/keystore/soundqr-release.jks` | kunci PKCS12, alias `soundqr`, berlaku 10.000 hari |
| `android/keystore.properties` | `storeFile`, `storePassword`, `keyAlias`, `keyPassword` |

Keduanya di luar git (lihat `.gitignore`). **Cadangkan keduanya.** Tanpa berkas
ini, aplikasi yang sudah terpasang tidak bisa diperbarui karena tanda tangannya
berbeda; pengguna harus mencopot pemasangan dan kehilangan data.

`app/build.gradle` membaca `keystore.properties` bila ada. Kalau tidak ada,
`assembleRelease` tetap jalan tetapi menghasilkan APK tanpa tanda tangan.

Verifikasi:

```bash
apksigner verify --print-certs app-release.apk
```

Untuk CI, simpan isi keystore sebagai secret base64 lalu tulis ulang
`keystore.properties` sebelum build.

Catatan: kunci debug dan kunci rilis berbeda, jadi APK rilis tidak bisa dipasang
menimpa APK debug. Pilih satu jalur pemasangan sejak awal.

## Basis data

- `capacitor.config.ts` wajib memuat
  `plugins.CapacitorSQLite.androidIsEncryption: false`.
  Default plugin adalah `true`: saat load ia membuat master key AndroidKeyStore
  dan `EncryptedSharedPreferences`. Kalau file prefs itu dipulihkan dari backup
  tanpa kunci keystore, semua panggilan SQLite ditolak dengan pesan
  `CapacitorSQLitePlugin: null` dan aplikasi menampilkan "Basis data gagal
  dibuka". Aplikasi selalu membuka koneksi dengan mode `no-encryption`, jadi
  jalur enkripsi plugin tidak dibutuhkan.
- `android:allowBackup="false"`. Backup otomatis tidak boleh memulihkan
  `shared_prefs` atau SQLite + WAL; pengguna memakai ekspor JSON/CSV di
  Setelan → Data.
- Pengguna lama yang terkena error di atas: hapus data aplikasi (riwayat memang
  belum bisa dibaca) atau pasang build 0.5.2+.

## Izin

| Izin | Alasan |
| --- | --- |
| `BIND_NOTIFICATION_LISTENER_SERVICE` | Layanan notifikasi (dideklarasikan di service) |
| `POST_NOTIFICATIONS` | Notifikasi status opsional (Android 13+) |
| `WAKE_LOCK` | Menjaga pengumuman saat layar mati |
| `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` | Panduan daya tahan (bukan otomatis) |
| `READ_PHONE_STATE` | Tidak dipakai; jangan tambahkan |
| `INTERNET` | Hanya untuk unduhan sekali pakai model suara neural; pengumuman tetap offline |

Akses notifikasi tidak bisa diminta lewat runtime permission biasa. Buka
`Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS` dan arahkan pengguna.

Android 13+ menyembunyikan toggle itu untuk APK sideload sampai "setelan
terbatas" diizinkan: Setelan → Aplikasi → SoundQR → ⋮ → Izinkan setelan
terbatas. Tanpa UI, aktifkan langsung lewat adb/Shizuku:

```bash
adb shell cmd notification allow_listener com.karuhundeveloper.soundqr/com.karuhundeveloper.soundqr.SoundQrNotificationListener
```

## Layanan notifikasi

`SoundQrNotificationListener extends NotificationListenerService`:

- `onListenerConnected()` → tandai service hidup, muat config.
- `onNotificationPosted(sbn)` → filter paket, ambil judul/teks/bigText, parse,
  hitung keyakinan, tulis event JSONL, panggil TTS bila perlu.
- `onNotificationRemoved()` → diabaikan.
- Config dibaca dari `filesDir/soundqr-config.json`, template dari
  `filesDir/soundqr-templates.json` (disalin dari `assets/shared/`).

Aturan penting:
- Jangan menulis SQLite dari native.
- Jangan memblokir thread utama; parsing harus < 20 ms.
- TTS memakai `TextToSpeech` dengan `AudioAttributes.USAGE_ASSISTANCE_SONIFICATION`
  atau `USAGE_MEDIA` agar terdengar.
- Hindari pengumuman ganda: hash identitas notifikasi = paket + nominal + teks +
  `notification_key` + `posted_at` (detik), sama seperti `eventHash()` di
  `app/lib/notif/hash.ts`. Pembayaran berulang dengan nominal sama tetap dicatat
  dan dibacakan; hanya repost notifikasi yang persis sama yang diabaikan
  (`dedupeWindowSec`, default 90 detik, `0` = nonaktif).

## Penjaga listener

Sistem melepas `NotificationListenerService` saat aplikasi di-swipe atau
didiamkan lama. Di MIUI/ZUI, `NotificationListenerService.requestRebind()` saja
sering diabaikan, sedangkan mematikan-nyalakan sakelar akses notifikasi di
Setelan selalu berhasil. `ListenerGuard` meniru cara itu:

- `restart()` → `setComponentEnabledSetting(DISABLED)`, tunggu 250 ms,
  `ENABLED`, lalu `requestRebind()`. Dibatasi sekali per 20 detik.
- `ensure()` → hanya bekerja bila izin ada dan `isConnected()` false.
- `schedule()` → `JobScheduler` periodik 15 menit (`ListenerGuardJob`,
  `setPersisted(true)`), sehingga listener hidup lagi tanpa membuka aplikasi.
- `ListenerBootReceiver` memanggil `ensure()` setelah `BOOT_COMPLETED` (tunda
  8 detik agar tidak berlomba dengan bind sistem) dan `MY_PACKAGE_REPLACED`.
- `MainActivity.onCreate()` selalu `ensureComponentEnabled()` supaya crash di
  tengah toggle tidak meninggalkan komponen mati; `onResume()` memanggil
  `ensure()`.
- `onListenerDisconnected()` meminta rebind segera.
- Setelan → Sumber notifikasi → **Pulihkan sekarang** memanggil `rebindListener()`
  yang memakai `ListenerGuard.restart()`, lalu melaporkan status koneksi
  sebenarnya ke UI.

Listener berjalan di proses aplikasi, jadi pemeriksaan `isConnected()`
berdasarkan flag statis tetap akurat.

## Spool

File: `filesDir/soundqr-spool.jsonl`.

- Append satu baris JSON + `\n`, flush segera.
- Rotasi bila > 1 MB: rename ke `.1`, mulai baru.
- `readSpool()` mengembalikan isi; `clearSpool()` menghapus setelah JS berhasil
  mengimpor (atau memindahkan offset).
- Jika JS gagal membaca, event tetap ada untuk percobaan berikutnya.

## Plugin `SoundQrNative`

Implementasi `@CapacitorPlugin(name = "SoundQrNative")` dengan method sesuai
`app/lib/native.ts`:

- `getStatus` → listener enabled/connected, battery exemption, platform.
- `openNotificationSettings`, `openAppSettings`.
- `rebindListener` → toggle komponen lalu tunggu sampai 2,5 detik.
- `requestBatteryExemption`.
- `listInstalledApps` → aplikasi yang bisa diluncurkan + ikon base64 (opsional).
- `syncConfig`, `readSpool`, `clearSpool`.
- `speak`, `stop`, `getSpeechStatus`, `getVoiceModel`.
- `setBrightness`.
- `getDeviceInfo`.

Semua method mengembalikan objek yang cocok dengan tipe TypeScript. Kegagalan
dikembalikan sebagai error yang ditangkap helper di `native.ts`.

## TTS

Default: `TextToSpeech(context, listener)` dengan locale `id-ID`.

- `getSpeechStatus()` melaporkan `engineReady`, `indonesian`, dan `voiceCount`.
  Tablet tanpa paket suara Indonesia (mis. Lenovo TB320FC) memakai
  `Locale.getDefault()` sebagai fallback, dan otomatis memakai model neural
  bila sudah diunduh.
- Jika `engine = "piper"` dan model tersedia → pakai sherpa-onnx; jika tidak,
  fallback ke sistem. Pemutaran neural memakai PCM 16-bit karena PCM float
  tidak didukung semua tablet.
- Antrean: hentikan ucapan sebelumnya (`stop()`), lalu `speak()`.
- Engine dibuat ulang otomatis (`initEngine()`) bila sistem melepasnya atau
  `speak()` mengembalikan `ERROR`; percobaan dibatasi sekali per 5 detik.
- Ucapkan `tts_text` yang sudah dirakit JS/native; jangan merakit ulang di native
  dengan aturan berbeda.

## Offline

- WebView memuat aset lokal (`capacitor://localhost`).
- Tidak ada `android:usesCleartextTraffic`.
- `INTERNET` hanya dipakai untuk mengunduh model suara neural sekali; setelah
  model tersimpan, pengumuman berjalan tanpa jaringan. Cek dengan:
  `aapt2 dump permissions app-release.apk`.
- Font/ikon/model dibundel; tidak ada Google Fonts.

## Ukuran & ABI

- Tanpa Piper: ±8–12 MB.
- Dengan Piper `id_ID-news_tts-medium-int8`: +±21 MB per ABI.
- Gunakan `abiFilters` (`arm64-v8a`, `armeabi-v7a`) dan App Bundle untuk Play.

## Checklist rilis

- [ ] `npm test`, `npm run typecheck` hijau
- [ ] `npm run generate` sukses
- [ ] `npx cap sync android`
- [ ] `assembleRelease` sukses, `apksigner verify --print-certs` memakai CN=SoundQR
- [ ] `aapt2 dump permissions` hanya `INTERNET` untuk unduhan model
- [ ] Uji di perangkat: onboarding, izin notifikasi, notifikasi nyata, layar mati
- [ ] Uji reboot: listener kembali aktif
- [ ] Uji OEM: Xiaomi/Samsung/Oppo (baterai)
- [ ] Ekspor JSON/CSV, reset, PIN
- [ ] Ukuran APK sesuai target
