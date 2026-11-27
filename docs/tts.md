# Suara & pengumuman

SoundQR mengumumkan pembayaran masuk, misalnya:

> “Lima puluh ribu rupiah telah diterima.”

## Lapisan

1. **Teks** — `app/lib/tts/terbilang.ts`
   - `terbilang(n)` mengubah angka menjadi kata Indonesia.
   - `spokenAmount(n, withRupiah)` menambahkan “rupiah”.
   - `buildSpeechText(template, ctx)` mengisi token kalimat.
2. **Pemutaran web** — `app/composables/useTts.ts` memakai `window.speechSynthesis`
   dengan `lang = 'id-ID'`.
3. **Pemutaran native** — plugin `SoundQrNative.speak()` memakai `TextToSpeech`
   Android. Layanan notifikasi memanggil TTS sendiri agar tetap berbunyi saat
   aplikasi tertutup.

## Template kalimat

Token yang didukung:

| Token | Contoh |
| --- | --- |
| `{amount}` | `lima puluh ribu rupiah` |
| `{amount_only}` | `lima puluh ribu` |
| `{source}` | `DANA` |
| `{sender}` | `Budi` |

Preset:

- `{amount} telah diterima` (default)
- `{source}: {amount} masuk`
- `Pembayaran {amount} dari {sender}`
- `{amount} masuk. Terima kasih.`

Jika `withRupiah = false`, kata “rupiah” dihilangkan dari `{amount}`.

## Angka

- Nominal selalu integer rupiah.
- `terbilang` mendukung 0, negatif (untuk kasus khusus), dan skala ribu/juta/miliar/triliun.
- Contoh: `50.000` → `lima puluh ribu`; `1.250.000` → `satu juta dua ratus lima puluh ribu`.
- Satuan “seribu” dan “seratus” ditangani khusus.

## Mesin suara

| Mesin | Kelebihan | Kekurangan |
| --- | --- | --- |
| `system` (default) | Ringan, tanpa model, memakai suara Indonesia perangkat | Kualitas tergantung OEM; sebagian perangkat belum punya data `id-ID` |
| `piper` (opsional) | Suara neural natural, offline | Menambah ±21 MB model + runtime; integrasi sherpa-onnx |

Jika mesin Piper tidak tersedia, aplikasi harus jatuh ke TTS sistem, bukan gagal
diam. Panduan pengguna: Setelan → Bahasa & masukan → Output teks-ke-suara →
unduh suara Indonesia.

## Pengaturan

- Kecepatan `0.6–1.4`, nada `0.7–1.3`, volume `0–1`.
- Ulangi pengumuman 1× atau 2×.
- Pratinjau memakai nominal 1.000 / 50.000 / 1.250.000.
- Perubahan disimpan otomatis (debounce 450 ms) dan dikirim ke config native.

## Kapan diumumkan?

`shouldAnnounce()` di `app/lib/notif/parser.ts`:
- hanya arah masuk (`in`), bukan keluar/OTP/promo;
- keyakinan ≥ ambang sensitivitas;
- bukan duplikat dalam jendela dedupe;
- jika di bawah ambang tetapi `reviewLowConfidence`, simpan sebagai `review`
  tanpa suara.

Pencocokan tagihan QRIS yang sukses selalu diumumkan dan ditandai `linked`.

## Uji manual

- Web: `/dev` → pilih fixture → **Proses & simpan** → dengar suara.
- Android: kirim notifikasi nyata, atau gunakan `adb shell cmd notification post`
  dengan paket sumber yang diaktifkan.
- `useTts.preview()` tidak menulis database.

## Batasan

- TTS tidak dijalankan saat mode senyap total atau fokus terganggu (DND); native
  memakai audio stream musik agar tetap terdengar, tetapi kebijakan DND tetap berlaku.
- Pengumuman tidak menunggu antrean panjang; permintaan baru menghentikan yang lama.
