# QRIS: statis → dinamis

Dokumen ini menjelaskan format payload QRIS yang dipakai SoundQR dan algoritma
konversi di `app/lib/qris/`.

## Format payload

QRIS adalah string TLV (tag–length–value):

```
00 02 01           payload format indicator = 01
01 02 12           point of initiation = 12 (dynamic)
53 03 360          mata uang = IDR
54 .. <nominal>    transaction amount (hanya QRIS dinamis)
55 02 02|03        tip indicator (fixed / percentage)
56 .. <nominal>    tip fixed
57 .. <persen>     tip percentage
58 02 ID           negara
59 .. <nama>       merchant name
60 .. <kota>       merchant city
63 04 <crc>        CRC16-CCITT (hex uppercase)
```

Tag lain (NMID `26`–`51`, `61`, `62`, dll.) dibiarkan apa adanya.

## Aturan konversi

`convertQris(payload, { amount, fee })`:

1. Parse dan validasi payload sumber. Tolak jika CRC tidak cocok atau tag wajib hilang.
2. Bulatkan nominal ke integer rupiah, `1 .. 9_999_999_999_999`.
3. Hapus tag yang dikelola: `54`, `55`, `56`, `57`, `63`.
4. Paksa tag `01` menjadi `12` (dinamis). Jika tidak ada, tambahkan setelah `00`.
5. Sisipkan `54` tepat sebelum tag `58` (negara), atau di akhir bila `58` tidak ada.
6. Jika ada biaya:
   - fixed → `55=02`, `56=<nominal biaya>`
   - persen → `55=03`, `57=<persen>`
7. Hitung ulang CRC: CRC16-CCITT-FALSE atas seluruh payload sampai `6304`, hasil
   4 digit hex uppercase.
8. Parse ulang hasil; jika tidak valid, lempar error.

Nominal pada `qris_charges.amount` adalah total yang harus dibayar pelanggan,
termasuk biaya. Nominal di payload dinamis harus sama.

## CRC16

Implementasi ada di `crc16.ts`: poly `0x1021`, init `0xFFFF`, tanpa refleksi,
XOR akhir `0x0000`. Sama dengan spesifikasi EMVCo.

## Validasi

`parseQris()` memeriksa:
- tag wajib `00, 53, 58, 59, 60, 63`;
- `00 = 01`, `53 = 360`, `58 = ID`;
- panjang CRC 4 dan posisi `6304` di akhir;
- CRC cocok;
- tipe/metode statis vs dinamis (`54` ada = dinamis).

Peringatan (bukan error) untuk NMID hilang, nama/kota kosong, atau payload yang
tampak dinamis tetapi tidak punya nominal.

## Batasan

- Konversi ini **bukan** verifikasi ke akuirer. Sebagian akuirer menolak QRIS yang
  nominalnya diubah atau mensyaratkan terminal terdaftar.
- Jangan pakai QRIS dinamis sebagai bukti pembayaran. Status lunas hanya dari
  notifikasi aplikasi pembayaran yang cocok.
- Jangan mengubah tag `26`–`51`; isinya bergantung pada provider.
- Uji nominal kecil sebelum dipakai jualan.

## Uji

`tests/qris.test.ts` mencakup:
- CRC known-answer,
- round-trip parse,
- konversi nominal + biaya fixed/persen,
- penolakan payload rusak,
- demo payload.

## Referensi

- [verssache/qris-dinamis](https://github.com/verssache/qris-dinamis) (MIT) — sumber algoritma.
- EMVCo QR Code Specification (TLV + CRC16).
