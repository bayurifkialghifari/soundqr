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
gradlew.bat assembleDebug
```

Atau `npm run android:debug`.

APK debug: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Izin

| Izin | Alasan |
| --- | --- |
| `BIND_NOTIFICATION_LISTENER_SERVICE` | Layanan notifikasi (dideklarasikan di service) |
| `POST_NOTIFICATIONS` | Notifikasi status opsional (Android 13+) |
| `WAKE_LOCK` | Menjaga pengumuman saat layar mati |
| `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` | Panduan daya tahan (bukan otomatis) |
| `READ_PHONE_STATE` | Tidak dipakai; jangan tambahkan |
| `INTERNET` | **Tidak boleh ada di rilis** |

Akses notifikasi tidak bisa diminta lewat runtime permission biasa. Buka
`Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS` dan arahkan pengguna.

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
- Hindari pengumuman ganda: simpan hash terakhir di memori + cek `dedupeWindowSec`.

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
- `requestBatteryExemption`.
- `listInstalledApps` → aplikasi yang bisa diluncurkan + ikon base64 (opsional).
- `syncConfig`, `readSpool`, `clearSpool`.
- `speak`, `stop`.
- `setBrightness`.
- `getDeviceInfo`.

Semua method mengembalikan objek yang cocok dengan tipe TypeScript. Kegagalan
dikembalikan sebagai error yang ditangkap helper di `native.ts`.

## TTS

Default: `TextToSpeech(context, listener)` dengan locale `id-ID`.

- Jika `engine = "piper"` dan model tersedia → pakai sherpa-onnx; jika tidak,
  fallback ke sistem.
- Antrean: hentikan ucapan sebelumnya (`stop()`), lalu `speak()`.
- Ucapkan `tts_text` yang sudah dirakit JS/native; jangan merakit ulang di native
  dengan aturan berbeda.

## Offline

- WebView memuat aset lokal (`capacitor://localhost`).
- Tidak ada `android:usesCleartextTraffic`.
- Hapus `INTERNET` dari manifest rilis; cek dengan:
  `aapt dump permissions app-release.apk`.
- Font/ikon/model dibundel; tidak ada Google Fonts.

## Ukuran & ABI

- Tanpa Piper: ±8–12 MB.
- Dengan Piper `id_ID-news_tts-medium-int8`: +±21 MB per ABI.
- Gunakan `abiFilters` (`arm64-v8a`, `armeabi-v7a`) dan App Bundle untuk Play.

## Checklist rilis

- [ ] `npm test`, `npm run typecheck` hijau
- [ ] `npm run generate` sukses
- [ ] `npx cap sync android`
- [ ] `assembleRelease` sukses, APK ditandatangani
- [ ] `aapt dump permissions` tanpa `INTERNET`
- [ ] Uji di perangkat: onboarding, izin notifikasi, notifikasi nyata, layar mati
- [ ] Uji reboot: listener kembali aktif
- [ ] Uji OEM: Xiaomi/Samsung/Oppo (baterai)
- [ ] Ekspor JSON/CSV, reset, PIN
- [ ] Ukuran APK sesuai target
