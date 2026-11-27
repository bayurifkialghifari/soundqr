# Notifikasi

## Arsitektur

```
Aplikasi pembayaran
        │ notifikasi Android
        ▼
NotificationListenerService (native, selalu hidup)
        │ parse cepat + TTS + tulis JSONL
        ▼
spool.jsonl  (app files dir)
        │ dibaca saat aplikasi dibuka / interval
        ▼
JS: ingestNativeEvent() → SQLite → UI
```

Kenapa dua tahap?

- Layanan native tetap mencatat dan berbunyi walau WebView tidak berjalan.
- Hanya JS yang menulis SQLite, sehingga tidak ada dua penulis yang saling mengunci.
- Spool bersifat append-only dan tahan crash.

## Kontrak native

`SoundQrNative.syncConfig({ config, templates })` menulis snapshot ke file.
Config berisi:

```json
{
  "sources": [
    { "package": "id.dana", "label": "DANA", "enabled": true, "templateId": "dana", "custom": null }
  ],
  "tts": { "engine": "system", "speed": 1, "pitch": 1, "volume": 0.85,
           "template": "{amount} telah diterima", "withRupiah": true, "repeat": 1 },
  "sensitivity": "normal",
  "dedupeWindowSec": 90,
  "reviewLowConfidence": true,
  "captureEnabled": false,
  "captureUntil": null
}
```

Event spool (satu baris JSON per event):

```json
{
  "id": "uuid",
  "package": "id.dana",
  "source_label": "DANA",
  "amount": 50000,
  "sender": "Budi",
  "kind": "qris",
  "confidence": 85,
  "status": "announced",
  "raw_title": "DANA",
  "raw_text": "Pembayaran QRIS berhasil. Rp50.000 telah diterima dari Budi.",
  "notification_key": "0|id.dana|123|null|...",
  "posted_at": 1760000000000,
  "captured_at": 1760000000000,
  "spoken_at": 1760000000000,
  "tts_text": "lima puluh ribu rupiah telah diterima",
  "dedupe_hash": "sha256..."
}
```

`ingestNativeEvent()` memvalidasi ulang hash, mencocokkan tagihan pending, dan
menyimpan transaksi.

## Parser

`parseNotification(input, sensitivity)`:

1. Ambil teks gabungan `title + text + bigText`.
2. Normalisasi (lowercase, spasi, angka).
3. Tolak OTP, promo, saldo, dan notifikasi keluar.
4. Cocokkan template aplikasi (regex nominal, kata kunci masuk, pengirim).
5. Ekstrak nominal: `Rp50.000`, `IDR 50.000`, `50rb`, `1,2jt`, `50.000,00`.
6. Hitung keyakinan 0–100 berdasarkan kekuatan bukti.
7. Tentukan arah `in` / `out` / `unknown` dan jenis (`qris`, `transfer`, `unknown`).

Ambang default:
- `longgar` (≥50%) — lebih banyak diumumkan, risiko salah baca.
- `normal` (≥60%) — default.
- `ketat` (≥75%) — hanya yang sangat yakin.

## Template preset

`shared/notification-templates.json` memuat:
DANA, GoPay, GoBiz, ShopeePay, OVO, BCA mobile, Livin' Mandiri, BRImo, Jago,
SeaBank, dan `generic`.

Setiap template punya:
- `packages` — paket yang cocok;
- `keywords` — kata kunci masuk;
- `exclude` — kata kunci keluar/OTP;
- `amountPatterns` — regex nominal;
- `senderPatterns` — regex pengirim.

Template kustom per paket disimpan sebagai JSON di `notification_sources.custom_json`.

## Dedupe

- Hash = SHA-256 dari paket + judul + teks + nominal + waktu yang dinormalisasi.
- Unique index `idx_transactions_dedupe`.
- Jendela waktu `dedupeWindowSec` (default 90 detik) mencegah notifikasi ganda
  dari aplikasi yang sama.
- Notifikasi dengan `notification_key` sama dianggap duplikat.

## Rekam notifikasi

Aktifkan **Rekam notifikasi 10 menit** di Setelan → Sumber. Semua notifikasi dari
paket yang dipantau disimpan ke spool dengan status `captured` (tidak disuarakan),
untuk membuat regex baru. Jangan biarkan aktif terus-menerus.

## Izin & daya tahan

- Akses notifikasi diberikan manual: Setelan → Notifikasi → Akses notifikasi.
- Minta pengecualian optimasi baterai di Setelan → Sumber (Android).
- Beberapa OEM (Xiaomi, Oppo, Vivo, Samsung) mematikan layanan; pandu pengguna
  mengunci aplikasi di recents dan menonaktifkan pembatasan latar.
- `BOOT_COMPLETED` tidak diperlukan untuk `NotificationListenerService`; sistem
  mengikat ulang setelah reboot bila izin masih ada.

## Debug

- `/dev` menampilkan status listener, hasil parsing, dan isi spool.
- Tombol **Tarik** memanggil `useSpool().drain()`.
- Log native memakai tag `SoundQR`.
