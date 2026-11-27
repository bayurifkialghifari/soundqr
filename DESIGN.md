# DESIGN.md — SoundQR

Arah desain resmi SoundQR: **bento kasir**. Dokumen ini menggantikan `docs/design.md`
sebagai sumber kebenaran untuk visual, komposisi, dan rasa antarmuka.

Catatan: tidak ada skill anti-slop yang terpasang di environment ini. Aturan
anti-slop karena itu ditulis eksplisit di sini dan wajib diikuti.

---

## 1. Ringkasan arah

SoundQR adalah alat kasir, bukan landing page. Referensi yang diminta:

- **Stitch** — blok besar, tipografi tebal, warna berani, komposisi modular.
- **AI Mobile App Onboarding Screens (Dribbble)** — onboarding dengan satu ide
  besar per layar, kartu visual besar, progres jelas, satu CTA.
- **QRIS for All: Empowering Micro-Vendors (Dribbble)** — rasa hangat untuk
  pedagang kecil, QRIS sebagai pusat layar, kartu merchant yang terasa seperti
  identitas toko.

Yang diambil dari referensi: **komposisi bento, skala tipografi, dan keberanian
warna**. Yang tidak diambil: neon, glassmorphism, gradien dekoratif, dan pill di
mana-mana.

Hasil yang dituju:

> Layar terasa seperti papan kasir modern: beberapa kartu besar yang masing-masing
> punya satu pekerjaan, angka uang sangat jelas, QRIS terasa seperti benda fisik.

---

## 2. Prinsip

1. **Satu kartu, satu pekerjaan.** Tidak ada kartu berisi tiga hal tidak berkaitan.
2. **Hero jelas.** Setiap layar punya satu kartu paling besar yang langsung
   menjawab pertanyaan utama pengguna (mis. “berapa masuk hari ini?”).
3. **Bento, bukan tumpukan.** Susun kartu dalam grid 2 kolom dengan span berbeda;
   jangan menumpuk semua kartu selebar layar.
4. **Angka adalah raja.** Nominal selalu tabular, besar, dan punya ruang napas.
5. **Warna bermakna.** Merah QRIS hanya untuk identitas QRIS. Hijau hanya untuk
   uang masuk/status aman. Selain itu netral.
6. **Jujur dan tenang.** Tidak ada animasi berlebihan, tidak ada klaim palsu,
   tidak ada dekorasi tanpa fungsi.

---

## 3. Anti-slop

### Dilarang

- Gradien neon, glow, glassmorphism, blur dekoratif, noise overlay.
- Emoji dekoratif di UI.
- Pill untuk semua hal. Pill hanya untuk status, filter, dan chip nominal.
- Bayangan tebal, border ganda, atau kartu di atas kartu di atas kartu.
- Ilustrasi 3D, blob, karakter maskot, atau hero marketing di dalam aplikasi.
- Teks hiperbolik: “revolusioner”, “terbaik”, “super canggih”.
- Font dari CDN atau Google Fonts. Hanya font sistem + monospace lokal.
- Warna status yang hanya dibedakan lewat warna tanpa teks/ikon.

### Diperbolehkan

- Blok warna datar (satu kartu gelap per layar).
- Sudut besar 20–28px dan garis rambut 1px.
- Satu aksen brand (merah QRIS) + satu aksen status (hijau).
- Ikon garis 16–20px dari `@lucide/vue`.
- Animasi 120–200ms untuk sheet, transisi langkah, dan angka berubah.

### Tes cepat sebelum merge

1. Apakah kartu ini punya satu tujuan yang bisa disebut dalam satu kalimat?
2. Apakah ada lebih dari dua warna aksen di layar ini?
3. Apakah masih terbaca jelas jika semua bayangan dihapus?
4. Apakah nominal dan status tetap jelas dalam mode gelap?
5. Apakah layar terlihat seperti alat kerja, bukan poster?

Jika ada jawaban “tidak” pada 1, 3, 4, atau “ya” pada 2/5, perbaiki dulu.

---

## 4. Token

Token hidup di `app/assets/css/main.css`. Jangan memakai hex langsung di komponen.

### Terang

| Token | Nilai | Fungsi |
| --- | --- | --- |
| `--paper` | `#F2EEE5` | latar halaman |
| `--surface` | `#FBF8F1` | kartu bento |
| `--surface-strong` | `#FFFFFF` | area QR, input |
| `--raised` | `#E9E3D6` | kontrol sekunder, chip |
| `--hairline` | `#DCD5C7` | garis 1px |
| `--ink` | `#17181A` | teks utama, kartu gelap |
| `--ink-soft` | `#5D5A52` | teks sekunder |
| `--brand` | `#C8342B` | identitas QRIS |
| `--brand-soft` | `#F6E3DF` | latar brand lembut |
| `--paid` | `#1E6B4E` | uang masuk |
| `--paid-soft` | `#DDEBE2` | latar uang masuk |
| `--review` | `#8A5A12` | perlu tinjauan |
| `--review-soft` | `#F4E8CF` | latar tinjauan |
| `--danger` | `#A3271F` | tindakan merusak |
| `--danger-soft` | `#F6DDD9` | latar bahaya |

### Gelap (opsional)

| Token | Nilai |
| --- | --- |
| `--paper` | `#111214` |
| `--surface` | `#191B1E` |
| `--surface-strong` | `#202328` |
| `--raised` | `#24272C` |
| `--hairline` | `#2C3036` |
| `--ink` | `#F3EFE6` |
| `--ink-soft` | `#A8A49A` |
| `--brand` | `#F06A5E` |
| `--paid` | `#6FD3A3` |

### Material

- Kartu: `bg-surface`, border `1px solid var(--hairline)`, radius 20px.
- Kartu hero: radius 24–28px, padding 20px.
- Kartu gelap: `bg-ink text-paper`, maksimal satu per layar.
- QR selalu di atas `--surface-strong` (putih), tanpa tint.
- Tidak ada shadow default. Jika perlu pemisah, pakai garis rambut.

---

## 5. Tipografi

| Peran | Ukuran | Gaya |
| --- | --- | --- |
| Hero nominal | 44–56px | semibold, tracking `-0.03em`, tabular |
| Judul layar | 24–28px | semibold, tracking `-0.02em`, balance |
| Judul kartu | 15–17px | semibold |
| Body | 12.5–13.5px | regular, line-height 1.5 |
| Label mikro | 10.5–11px | uppercase, tracking `0.08em`, `--ink-soft` |
| Teknis | 10.5–12px | monospace (NMID, payload, hash, paket) |

Aturan:

- Uang selalu `font-tabular`.
- Jangan memakai lebih dari 3 ukuran teks dalam satu kartu.
- Jangan memakai font weight 300; minimum 400.
- Angka besar tidak diberi ikon di dalam baris yang sama kecuali ikon status kecil.

---

## 6. Grid bento

### Mobile

- Grid 2 kolom, gap 10px, padding halaman 20px.
- Lebar konten mengikuti layar; preview web dibatasi `29rem` dan tetap 2 kolom.
- Tinggi minimum kartu 92px.
- Span yang tersedia: `1×1`, `1×2` (tinggi), `2×1` (lebar), `2×2` (hero).

```
┌─────────────┬─────────────┐
│  HERO 2×1   │             │  ← satu hero per layar
├─────────────┼─────────────┤
│  1×1        │  1×1        │
├─────────────┴─────────────┤
│  KONTEN 2×1               │
├─────────────┬─────────────┤
│  1×1        │  1×1        │
└─────────────┴─────────────┘
```

### Aturan komposisi

1. Setiap layar punya **tepat satu hero** (2×1 atau 2×2).
2. Maksimal **satu kartu gelap** per layar.
3. Maksimal **dua warna aksen** per layar (brand + status).
4. Jangan membuat grid lebih dari 2 kolom di mobile.
5. Kartu tidak boleh kosong secara visual; isi dengan angka, status, atau aksi.
6. Jarak antar bagian besar 24px; jarak antar kartu dalam grid 10px.

### Di desktop/web preview

- Konten tetap satu kolom `max-w-[29rem]`, grid tetap 2 kolom.
- Jangan membuat dashboard desktop terpisah; ini aplikasi ponsel.

---

## 7. Komponen dasar

Tambahkan primitif berikut sebelum mendesain ulang layar:

| Komponen | Tanggung jawab |
| --- | --- |
| `BentoGrid` | grid 2 kolom, gap 10px, padding 20px |
| `BentoTile` | kartu dengan `span`, `tone` (`surface`/`dark`/`brand`), `padding` |
| `TileLabel` | label mikro + opsional ikon |
| `TileValue` | angka besar tabular + satuan |
| `TileAction` | baris aksi di dalam kartu, target ≥44px |
| `StatusDot` | titik status + teks, bukan warna saja |
| `QrisBadge` | penanda QRIS utama, memakai `--brand` |

`BentoTile` tidak boleh punya shadow, gradient, atau blur. Ia hanya mengatur
span, latar, border, radius, dan padding.

---

## 8. Blueprint layar

### 8.1 Onboarding

Tujuan: satu ide besar per langkah, terasa seperti carousel kartu, bukan form.

Struktur:

```
header: logo + Lewati
progres: 3 segmen
judul besar (2–3 baris)
bento:
  ┌───────────────────────────┐
  │ HERO: visual/langkah      │ 2×2
  │ (mock notifikasi / QR)    │
  └───────────────────────────┘
  ┌───────────┬───────────────┐
  │ 1×1       │ 1×1           │
  │ offline   │ privasi       │
  └───────────┴───────────────┘
footer: CTA utama + catatan kecil
```

Langkah:

1. **Selamat datang** — hero berisi mock notifikasi pembayaran + gelombang suara.
   Dua kartu kecil: “Offline” dan “Hanya pembayaran”.
2. **Akses notifikasi** — hero berisi status akses + tombol buka setelan.
   Kartu kecil: baterai dan penjelasan singkat.
3. **QRIS merchant** — hero berisi dropzone QR besar (dashed) dan status valid.
   Kartu kecil: “Pakai demo” dan “Tempel kode”.

Aturan:

- Judul maksimal 3 baris, 24–28px.
- Satu CTA utama di footer, satu tautan sekunder.
- Progres memakai segmen, bukan titik.
- Jangan menampilkan lebih dari 2 tombol setara dalam satu langkah.

### 8.2 Kasir

Tujuan: nominal masuk terlihat dalam 1 detik, QR bisa dibuat dalam 3 ketukan.

```
header: Kasir + tema
bento:
  ┌───────────────────────────┐
  │ HERO: Masuk hari ini      │ 2×1 (gelap)
  │ Rp 1.250.000 · 12 trx     │
  └───────────────────────────┘
  ┌───────────┬───────────────┐
  │ Notifikasi│ Suara         │ 1×1
  └───────────┴───────────────┘
  ┌───────────────────────────┐
  │ Nominal + chip cepat      │ 2×1
  │ Rp 50.000                 │
  └───────────────────────────┘
  ┌───────────────────────────┐
  │ Keypad                    │ 2×1
  └───────────────────────────┘
  ┌───────────────────────────┐
  │ CTA Buat QRIS (gelap)     │ 2×1
  └───────────────────────────┘
  ┌───────────┬───────────────┐
  │ Menunggu  │ QRIS utama    │ 1×1
  └───────────┴───────────────┘
  ┌───────────────────────────┐
  │ Terakhir                  │ 2×2
  └───────────────────────────┘
```

Aturan:

- Hero nominal masuk memakai kartu gelap; hanya satu kartu gelap di layar ini.
- Nominal yang sedang diketik menjadi fokus kedua, ukuran 44–56px.
- CTA “Buat QRIS” adalah tombol terbesar; jangan dikalahkan oleh keypad.
- Chip nominal cepat maksimal 6, scroll horizontal tanpa scrollbar.
- Pending charge tampil sebagai kartu kecil dengan countdown.
- Ringkasan notifikasi/TTS berupa kartu kecil, bukan banner panjang.

### 8.3 QRIS saya

Tujuan: QRIS terasa seperti identitas toko, bukan daftar tabel.

```
header: QRIS saya + tambah
bento:
  ┌───────────────────────────┐
  │ HERO: QRIS utama          │ 2×2
  │ [QR]  Nama merchant       │
  │       NMID · Utama        │
  └───────────────────────────┘
  ┌───────────┬───────────────┐
  │ Profil 2  │ Profil 3      │ 1×1
  └───────────┴───────────────┘
  ┌───────────────────────────┐
  │ + Tambah QRIS (dashed)    │ 2×1
  └───────────────────────────┘
```

Aturan:

- Hero menampilkan QR asli pada kartu putih, nama merchant, NMID, dan badge
  “Utama” memakai `--brand`.
- Profil cadangan memakai kartu 1×1 dengan inisial toko dan status.
- Kartu “Tambah QRIS” bergaya dashed, bukan tombol penuh.
- Detail QRIS dibuka sebagai sheet dengan QR besar + metadata berbentuk tile.
- Jangan menampilkan seluruh payload di kartu; payload hanya di detail.

### 8.4 Riwayat

```
header: Riwayat + muat ulang
bento:
  ┌───────────┬───────────────┐
  │ Hari ini  │ Perlu tinjau  │ 1×1
  └───────────┴───────────────┘
filter: Semua / Tinjau / Cocok
list: kartu per hari
```

Aturan:

- Ringkasan hari ini memakai nominal tabular.
- Kartu “Perlu tinjau” memakai `--review`, bukan merah.
- Setiap grup hari adalah satu kartu dengan header tanggal dan baris transaksi.
- Detail transaksi memakai sheet: nominal besar, status, metadata 2 kolom,
  teks mentah monospace, aksi status.

### 8.5 Setelan

```
header: Setelan
bento:
  ┌───────────────────────────┐
  │ HERO: merchant + status   │ 2×1
  └───────────────────────────┘
  ┌───────────┬───────────────┐
  │ Tema      │ PIN           │ 1×1
  └───────────┴───────────────┘
list: grup menu (Notifikasi, QRIS, Data, Lainnya)
```

Aturan:

- Hanya bagian atas yang bento; daftar menu tetap berupa grup baris agar mudah
  dipindai.
- Baris menu memakai ikon garis, label, dan nilai ringkas.
- Status notifikasi dan PIN tampil sebagai teks + titik, bukan warna saja.

### 8.6 Sheet dan dialog

- Sheet naik dari bawah, radius atas 24px, latar `--surface`.
- Header sheet: judul 17px + deskripsi 12.5px.
- Aksi utama di bawah, aksi sekunder sebagai teks.
- QR sheet: kartu putih 228px, nominal 34px di atas, countdown di bawah.
- Tidak ada sheet di atas sheet. Jika butuh dua langkah, ganti isi sheet.

---

## 9. Motion

| Elemen | Durasi | Easing |
| --- | --- | --- |
| Ganti langkah onboarding | 180ms | `ease-out` |
| Buka/tutup sheet | 200ms | `ease-out` |
| Angka berubah | 120ms | `ease-out` |
| Tekan tombol | 100ms | `ease-out` |

- Translasi maksimum 8px.
- Tidak ada bounce, spring berlebihan, atau animasi loop dekoratif.
- Hormati `prefers-reduced-motion`.

---

## 10. Aksesibilitas

- Target sentuh minimum 44×44px.
- Tombol ikon wajib punya `aria-label`.
- Status wajib punya teks; warna hanya penguat.
- Kontras teks minimum AA.
- Fokus terlihat memakai `--ring` (2px, offset 2px).
- Toggle memakai `role="switch"` + `aria-checked`.
- Sheet memakai `role="dialog"`, bisa ditutup dengan Escape kecuali sedang sibuk.
- Angka uang dibacakan sebagai teks lengkap oleh pembaca layar.

---

## 11. Copywriting

- Bahasa Indonesia, kalimat pendek, tanpa hiperbola.
- Label teknis huruf kecil dan monospace.
- Contoh:
  - “Masuk hari ini”
  - “Menunggu pembayaran”
  - “QRIS dinamis dibuat lokal dan bukan bukti pembayaran.”
  - “Akses notifikasi belum aktif”
- Jangan memakai tanda seru di status.
- Jangan menyebut “AI” kecuali memang fitur AI.

---

## 12. Implementasi

### File yang disentuh

- `app/assets/css/main.css` — token baru (`--brand`, `--surface-strong`, radius).
- `app/components/atoms/` — `StatusDot`, `QrisBadge`.
- `app/components/molecules/` — `BentoGrid`, `BentoTile`, `TileLabel`, `TileValue`.
- `app/components/organisms/` — redesign:
  - `OnboardingIntro`, `OnboardingNotifications`, `OnboardingQris`
  - `CashierSummary`, `CashierNotice`, `CashierAmountPad`,
    `CashierPendingCharges`, `CashierRecent`
  - `QrisProfileList`, `QrisDetailSheet`
  - `TransactionFilterBar`, `TransactionList`
  - `SettingsAccountCard`, `SettingsMenu`
- `app/pages/` — hanya menyesuaikan susunan, bukan logic.
- Composable tidak berubah; redesign adalah perubahan presentasi.

### Urutan kerja

1. Tambah token dan primitif bento.
2. Redesign onboarding (3 langkah).
3. Redesign kasir.
4. Redesign QRIS saya + detail sheet.
5. Redesign riwayat.
6. Rapikan setelan.
7. Update `docs/design.md` menjadi tautan ke dokumen ini.
8. Jalankan `npm run typecheck`, `npm test`, `npm run smoke`.

### Definition of done

- Setiap layar punya satu hero dan maksimal satu kartu gelap.
- Tidak ada gradient, glassmorphism, atau shadow tebal.
- Nominal tabular dan terbaca jelas di terang/gelap.
- Onboarding bisa diselesaikan tanpa membaca paragraf panjang.
- QRIS utama terlihat seperti identitas toko.
- Semua route dan sheet lulus smoke test tanpa error.
- Tidak ada regresi pada parser, QRIS, atau TTS.

---

## 13. Referensi

- Stitch — komposisi blok besar dan tipografi tebal (ambil struktur, bukan efek).
- [AI Mobile App Onboarding Screens](https://dribbble.com/shots/26172693-AI-Mobile-App-Onboarding-Screens)
  — satu ide per layar, hero visual, progres segmen.
- [QRIS for All: Empowering Micro-Vendors](https://dribbble.com/shots/26945225-QRIS-for-All-Empowering-Micro-Vendors)
  — QRIS sebagai pusat layar dan rasa hangat untuk pedagang kecil.
