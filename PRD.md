# PRD — SoundQR v1

## Masalah

Merchant QRIS kecil sering:
- tidak mendengar notifikasi karena ponsel di dalam laci atau layar mati;
- harus membuka aplikasi pembayaran untuk memastikan uang masuk;
- tidak tahu pembayaran mana yang cocok dengan nominal yang sedang ditagihkan;
- ragu memakai aplikasi pihak ketiga karena takut data transaksi keluar.

## Pengguna utama

1. **Warung/kopi keliling** — satu ponsel Android, satu QRIS, butuh konfirmasi suara.
2. **Merchant dengan beberapa outlet/QRIS** — perlu beberapa profil QRIS dan QRIS utama.
3. **Operator kasir** — butuh layar nominal besar, QR layar penuh, dan riwayat cepat.

## Tujuan v1

- Mengumumkan pembayaran masuk dalam < 2 detik setelah notifikasi muncul.
- Membaca notifikasi dari minimal 10 aplikasi pembayaran populer tanpa konfigurasi regex.
- Membuat QRIS dinamis dari QRIS statis merchant sepenuhnya offline.
- Mencocokkan pembayaran dengan tagihan QRIS dinamis yang masih pending.
- Menyimpan semua data lokal dan bisa diekspor.

## Non-tujuan v1

- Bukan gateway pembayaran; tidak memverifikasi ke akuirer.
- Tidak ada akun, cloud sync, dashboard web, atau multi-perangkat.
- Tidak membaca SMS/email (hanya notifikasi).
- Tidak mendukung iOS pada v1.
- Tidak menjamin semua akuirer menerima QRIS yang nominalnya diubah.

## Alur utama

### Onboarding
1. Penjelasan singkat + izin akses notifikasi.
2. Pilih sumber notifikasi (preset atau aplikasi terpasang).
3. Tambah QRIS (unggah, tempel, atau demo) → kasir.

### Kasir
1. Masukkan nominal lewat keypad (atau preset cepat).
2. Atur biaya opsional (fixed/persen) → nominal total.
3. Tekan **Buat QRIS** → QR dinamis tampil di sheet.
4. Pelanggan memindai; notifikasi pembayaran masuk.
5. SoundQR mengumumkan nominal dan menandai tagihan lunas bila cocok.
6. Jika keyakinan rendah → masuk antrean tinjauan, tidak diumumkan.

### Riwayat
- Daftar transaksi per hari, filter Semua / Tinjau / Cocok QRIS.
- Detail: teks mentah, keyakinan, sumber, aksi tandai lunas/abaikan/hapus.
- Putar ulang pengumuman.

### Setelan
- Sumber notifikasi, template, sensitivitas, dedupe, rekam notifikasi.
- Suara: mesin, template kalimat, kecepatan/nada/volume, pratinjau.
- QRIS: daftar profil, QRIS utama, lihat/bagikan, hapus.
- Keamanan: PIN 6 angka untuk setelan.
- Data: ekspor JSON/CSV, hapus riwayat, reset total.
- Tentang: versi, lisensi, catatan offline.

## Kebutuhan fungsional

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F1 | Listener notifikasi native, jalan saat aplikasi tertutup | Wajib |
| F2 | Parser nominal (Rp, IDR, rb, jt, desimal) + arah masuk/keluar | Wajib |
| F3 | Template preset 10 aplikasi + regex kustom | Wajib |
| F4 | Dedupe berdasarkan hash + jendela waktu | Wajib |
| F5 | TTS kalimat "X telah diterima" | Wajib |
| F6 | Banyak QRIS, satu utama | Wajib |
| F7 | Konversi statis→dinamis + CRC16 | Wajib |
| F8 | Pencocokan tagihan berdasarkan nominal + waktu | Wajib |
| F9 | Antrean tinjauan untuk keyakinan rendah | Wajib |
| F10 | Ekspor JSON/CSV | Wajib |
| F11 | PIN setelan | Wajib |
| F12 | Rekam notifikasi 10 menit untuk debugging | Sebaiknya |
| F13 | TTS neural Piper offline | Opsional |
| F14 | Mode layar penuh + keep awake | Wajib |

## Kebutuhan non-fungsional

- **Offline penuh**: APK rilis tanpa `INTERNET`.
- **Privasi**: tidak ada telemetri; teks notifikasi hanya di perangkat.
- **Kinerja**: boot < 3 detik; ingest < 100 ms; UI 60 fps.
- **Ukuran**: < 15 MB tanpa model Piper; < 70 MB dengan model.
- **Ketahanan**: event tetap tercatat saat JS tidak berjalan (spool native).
- **Aksesibilitas**: kontras AA, target sentuh ≥ 44 px, dukungan pembaca layar dasar.

## Metrik keberhasilan

- ≥ 95% notifikasi uji pada fixture terklasifikasi benar.
- Tidak ada kehilangan event saat aplikasi ditutup paksa (spool).
- Merchant dapat membuat QRIS dinamis < 15 detik dari layar kasir.
- Nol permintaan jaringan pada build rilis.

## Risiko

| Risiko | Mitigasi |
| --- | --- |
| Format notifikasi berubah | Preset + regex kustom + rekam notifikasi + antrean tinjauan |
| OEM mematikan layanan latar | Panduan baterai + tombol permintaan exemption |
| Akuirer menolak QRIS dinamis | Peringatan jelas; uji nominal kecil; bukan bukti bayar |
| Model Piper besar/berat | Default TTS sistem; Piper opsional |
| Salah baca nominal | Ambang keyakinan, dedupe, tinjauan manual |

## Rilis

v1.0.0 — Android 8+ (API 26+), target SDK 36. Web preview untuk pengembangan.
