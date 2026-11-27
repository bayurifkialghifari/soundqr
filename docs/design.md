# Desain: paper & ink

SoundQR harus terasa seperti alat kasir, bukan landing page. Acuan visual: struk
kasir, buku catatan merchant, layar terminal pembayaran.

## Prinsip

1. **Kertas dan tinta.** Latar `--paper` hangat, teks `--ink` hampir hitam, garis
   rambut `--hairline`. Tidak ada gradien dekoratif.
2. **Satu aksen.** Hijau `--paid` hanya untuk uang masuk atau status aman. Merah
   `--danger` hanya untuk tindakan merusak. Sisanya netral.
3. **Angka adalah raja.** Nominal memakai `font-tabular`; label teknis (NMID,
   payload, paket) memakai monospace huruf kecil.
4. **Kepadatan terkendali.** Satu layar kasir memuat ringkasan, keypad, dan QRIS
   utama tanpa scroll berlebihan. Jarak vertikal 4/6, bukan 12+.
5. **Jujur.** Status "menunggu", "tinjau", dan "cocok" memakai teks, bukan hanya
   warna. QRIS dinamis diberi catatan bahwa itu bukan bukti pembayaran.

## Anti-slop

Jangan gunakan:

- gradien neon, glow, glassmorphism, atau blur dekoratif;
- pill di mana-mana (hanya status dan filter yang boleh pill);
- emoji dekoratif di UI;
- bayangan tebal atau border ganda;
- ilustrasi 3D, blob, atau hero besar di aplikasi utilitas;
- teks pemasaran hiperbolik ("revolusioner", "terbaik di dunia");
- font web dari CDN. Font sistem + monospace lokal saja.

Boleh:

- garis tipis 1px, sudut `rounded-lg`/`rounded-xl`, latar `bg-surface`;
- satu aksen hijau untuk nominal masuk;
- ikon garis 16–20px dari `@lucide/vue`;
- animasi singkat 100–200ms untuk sheet dan transisi halaman.

## Token

Token didefinisikan di `app/assets/css/main.css`:

| Token | Fungsi |
| --- | --- |
| `--paper` | latar halaman |
| `--surface` | kartu dan sheet |
| `--raised` | kontrol sekunder, chip |
| `--hairline` | garis pemisah |
| `--ink` | teks utama |
| `--muted-foreground` | teks sekunder |
| `--paid` / `--paid-soft` | uang masuk, status aman |
| `--review` / `--review-soft` | perlu tinjauan |
| `--danger` / `--danger-soft` | tindakan merusak |

Gunakan lewat utilitas Tailwind (`bg-paper`, `text-paid`, `border-hairline`),
bukan hex langsung di komponen.

## Tipografi

- Font sistem (`ui-sans-serif`, `system-ui`) untuk UI.
- Monospace untuk payload, NMID, hash, paket, dan angka teknis.
- Ukuran uang: `display` 44px di kasir, `xl` 34px di ringkasan/sheet.
- Label kecil: 10.5–11.5px, huruf kapital, tracking lebar (`micro-label`).

## Komponen

- **Atom**: `Money`, `StatusPill`, `ToggleSwitch`, `AppLogo`.
- **Molecule**: `AppHeader`, `SectionCard`, `SettingRow`, `SettingsGroup`,
  `AmountKeypad`, `PinPad`, `SheetModal`, `QrCanvas`, `TransactionItem`,
  `EmptyState`.
- **Organism**: satu bagian layar yang punya nama domain, misalnya
  `CashierAmountPad`, `SourceList`, `QrisProfileList`, `TransactionDetailSheet`.
- **Page**: hanya menyusun organism dan memanggil composable. Target < 150 baris.

Aturan: jika sebuah blok template punya nama domain dan dipakai/diuji terpisah,
jadikan organism. Jika state dan aksi lebih dari sekadar binding, pindahkan ke
composable.

## Aksesibilitas

- Target sentuh minimal 44px; tombol ikon wajib `aria-label`.
- Kontras teks minimal AA; jangan mengandalkan warna saja untuk status.
- Sheet dapat ditutup dengan Escape kecuali sedang sibuk.
- Fokus terlihat (`:focus-visible`) memakai `--ring`.
- Gunakan `role="switch"` + `aria-checked` untuk toggle, `role="dialog"` untuk
  sheet.

## Mode gelap

Opsional, mengikuti sistem. Palet gelap memakai `--paper #121316` dan
`--paid #6fd3a3`. Jangan membuat dua sistem warna terpisah; semua lewat token.
