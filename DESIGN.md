# DESIGN.md — SoundQR

Arah desain resmi SoundQR: **QRIS Bisnis**. Dokumen ini adalah sumber kebenaran
untuk token, komposisi, dan rasa antarmuka. Dokumen lama (`docs/design.md`)
tidak dipakai lagi.

Referensi utama: [QRIS for All: Empowering Micro-Vendors](https://dribbble.com/shots/26945225-QRIS-for-All-Empowering-Micro-Vendors).
Yang diambil: gradasi biru → teal, kartu putih di atas halaman abu muda, aksen
oranye untuk aksi, dan QRIS yang terasa seperti benda fisik milik pedagang.
Yang tidak diambil: efek neon, glassmorphism, dan dekorasi tanpa fungsi.

---

## 1. Prinsip

1. **Satu layar, satu pekerjaan.** Kasir untuk menerima uang, QRIS untuk
   menunjukkan kode, Riwayat untuk memeriksa.
2. **Angka adalah raja.** Nominal selalu tabular, besar, dan punya ruang napas.
3. **Warna bermakna.** Biru/teal untuk identitas dan hero, oranye hanya untuk
   aksi utama, hijau hanya untuk uang masuk.
4. **Jujur dan tenang.** Tidak ada klaim palsu, animasi berlebihan, atau
   ilustrasi yang menutupi informasi.
5. **Offline terlihat.** Semua visual dimuat lokal; tidak ada aset dari jaringan.

---

## 2. Anti-slop

### Dilarang

- Gradien neon, glow, glassmorphism, noise overlay, dan blur dekoratif.
- Emoji dekoratif di UI.
- Pill untuk semua hal. Pill hanya untuk status, filter, dan chip nominal.
- Bayangan bertumpuk di atas kartu lain, border ganda.
- Teks hiperbolik: “revolusioner”, “terbaik”, “super canggih”.
- Font dari CDN atau Google Fonts.
- Status yang hanya dibedakan lewat warna tanpa teks atau ikon.

### Diperbolehkan

- **Gradasi merek** hanya pada hero (kasir, setelan, subhalaman setelan,
  onboarding), ringkasan riwayat, dan kartu QR. Tidak pada kartu isi, tombol
  sekunder, atau teks.
- Sudut kartu 20–28px, garis rambut 1px, satu bayangan lembut untuk kartu yang
  mengambang di atas hero.
- Satu aksen oranye (`--cta`) untuk aksi utama; satu aksen hijau (`--paid`)
  untuk uang masuk; merah hanya untuk tindakan merusak.
- Ikon garis 16–20px dari `@lucide/vue`.
- Ilustrasi SVG datar untuk onboarding, bukan foto atau render 3D.

### Tes cepat sebelum merge

1. Apakah kartu ini punya satu tujuan yang bisa disebut dalam satu kalimat?
2. Apakah gradasi hanya muncul di hero/QR, bukan di mana-mana?
3. Apakah masih terbaca jika semua bayangan dihapus?
4. Apakah nominal dan status tetap jelas di mode gelap?
5. Apakah layar terasa seperti alat kerja, bukan poster?

---

## 3. Token

Token hidup di `app/assets/css/main.css`. Jangan memakai hex langsung di
komponen kecuali untuk ornamen dekoratif satu kali pakai.

### Terang

| Token | Nilai | Fungsi |
| --- | --- | --- |
| `--background` | `#eef1f6` | latar halaman |
| `--surface` | `#ffffff` | kartu |
| `--surface-strong` | `#f8fafc` | kontrol sekunder, keypad |
| `--raised` | `#e9eef5` | hover, chip, area tekan |
| `--hairline` | `#e2e8f0` | garis 1px |
| `--ink` | `#0f172a` | teks utama |
| `--muted` | `#64748b` | teks sekunder |
| `--brand` | `#0e8f83` | identitas SoundQR |
| `--brand-soft` | `#e2f2ef` | latar brand lembut |
| `--brand-deep` | `#0b4a8f` | biru merek |
| `--cta` | `#ea580c` | aksi utama |
| `--paid` | `#16a34a` | uang masuk |
| `--paid-soft` | `#dcfce7` | latar uang masuk |
| `--review` | `#b45309` | perlu tinjauan |
| `--review-soft` | `#fef3c7` | latar tinjauan |
| `--danger` | `#dc2626` | tindakan merusak |
| `--danger-soft` | `#fee2e2` | latar bahaya |

### Gradasi

| Token | Nilai | Dipakai di |
| --- | --- | --- |
| `--gradient-brand` | `160deg, #07539a → #0d7a90 → #17a08c` | hero kasir, setelan, subhalaman, onboarding, ringkasan riwayat |
| `--gradient-teal` | `135deg, #0f8f86 → #18a394` | kartu QR |

Kelas utilitas: `.bg-brand-gradient`, `.bg-teal-gradient`.

### Gelap

| Token | Nilai |
| --- | --- |
| `--background` | `#0a1120` |
| `--surface` | `#111b2e` |
| `--surface-strong` | `#16223a` |
| `--raised` | `#1b2942` |
| `--hairline` | `#22304a` |
| `--ink` | `#e8eef7` |
| `--muted` | `#93a4bd` |
| `--brand` | `#2dd4bf` |
| `--cta` | `#f97316` |
| `--paid` | `#4ade80` |

Gradasi mode gelap diturunkan kecerahannya; jangan memakai gradasi terang di
latar gelap.

### Material

- Kartu: `bg-surface`, radius `rounded-card` (24px), `shadow-card` bila perlu.
- Kartu hero/QR: `rounded-hero` (28px) + `shadow-float`, gradasi penuh.
- QR selalu di atas putih murni tanpa tint, dengan quiet zone.
- Keypad memakai `bg-surface-strong` di dalam kartu putih.
- Jangan memakai border pada kartu yang sudah punya bayangan.

---

## 4. Tipografi

| Peran | Ukuran | Gaya |
| --- | --- | --- |
| Nominal hero | 40–52px | semibold, tracking `-0.03em`, tabular |
| Nominal kartu | 28–34px | semibold, tabular |
| Judul layar | 24–28px | semibold, tracking `-0.02em`, balance |
| Judul kartu | 14–16px | semibold |
| Body | 11.5–13.5px | regular, line-height 1.45–1.5 |
| Label mikro | 9.5–10.5px | uppercase, tracking `0.14em`, putih 60% di hero |
| Teknis | 9–12px | monospace (NMID, payload, paket) |

Aturan:

- Uang selalu `font-tabular`.
- Simbol `Rp` lebih kecil (0.55em) dan redup; angkanya yang besar.
- Jangan memakai font weight 300; minimum 400.
- Di atas gradasi, gunakan putih; teks sekunder memakai putih 60–75%.

---

## 5. Bentuk dan jarak

- Padding halaman: 20px (`px-5`).
- Jarak antar kartu: 12px (`space-y-3`) atau 10px untuk grid rapat.
- Radius: `rounded-xl` (12px) untuk kontrol, `rounded-2xl` (16px) untuk panel,
  `rounded-card` (24px) untuk kartu, `rounded-hero` (28px) untuk hero/QR.
- Tinggi tombol utama: 48–52px. Target sentuh minimum 44px.
- Satu hero per layar. Kartu lain tidak boleh bersaing ukuran.
- Semua hero memakai `.hero-band`: tinggi minimum 9rem di ponsel dan 8.5rem di
  tablet, padding bawah 3.5rem/2rem, dan struktur sama—logo atau tombol kembali,
  label mikro, judul 22px, satu baris subjudul. Jangan menambah baris di dalam
  hero; nominal ringkasan pindah ke kartu yang menumpuk.

### Tablet

- Breakpoint `md` (768px). `.app-frame` melebar ke 48rem di tablet dan 64rem
  di desktop; konten memakai `md:px-8`.
- Konten padat (kasir, riwayat, sumber, suara, keamanan, data, simulator,
  tentang) menjadi dua kolom dengan `md:grid`; kolom kiri untuk ringkasan atau
  input, kolom kanan untuk hasil atau aksi.
- Bottom nav berubah menjadi bilah mengambang (`md:bottom-4`) agar tidak
  menempel ke tepi layar.
- Hero memakai `.hero-band`; tingginya sama di semua layar. Subhalaman memakai
  `md:mt-0` agar kartu mulai di bawah hero; kasir, riwayat, dan setelan
  membiarkan kartu menumpuk dengan `-mt-10`/`-mt-12`.
- Jangan meregangkan satu kartu selebar 64rem tanpa isi; bagi menjadi kolom
  atau batasi lebar baca.

---

## 6. Blueprint layar

### 6.1 Onboarding

Tujuan: tiga langkah, satu ide besar per langkah, terasa seperti aplikasi
keuangan—bukan form.

```
hero gradasi biru → teal
  ├─ progress 3 segmen + Lewati
  └─ ilustrasi SVG (ponsel + koin + daun)
sheet putih (rounded-t-[2rem])
  ├─ judul 2–3 baris
  ├─ deskripsi singkat
  ├─ 3 baris fitur dengan ilustrasi mini
  ├─ “Lihat info selengkapnya” (accordion)
  ├─ baris “Mendukung” + logo brand
  └─ CTA oranye + tautan sekunder
footer diberi jarak bawah 2rem + safe-area
```

Langkah:

1. **Selamat datang** — “Jadi praktis dengan SoundQR.” Ilustrasi ponsel dengan
   nominal dan gelombang suara. Fitur: notifikasi otomatis, nominal diumumkan,
   tetap di perangkat.
2. **Izin notifikasi** — ilustrasi ponsel + lonceng + perisai. Dua kartu status:
   akses notifikasi dan optimasi baterai. CTA “Buka setelan notifikasi”, tautan
   “Lanjut tanpa mengaktifkan”.
3. **QRIS merchant** — ilustrasi kartu QRIS. Input nama (opsional) dan area
   tempel/unggah kode. Tidak ada tombol demo.

Aturan:

- Jangan memakai foto, render 3D, atau aset jaringan.
- CTA footer tidak boleh menempel ke tepi bawah; sisakan ruang aman.
- Hanya satu CTA utama per langkah.

### 6.2 Kasir

Tujuan: nominal masuk terlihat dalam satu detik, QRIS dibuat dalam tiga ketukan.

```
hero gradasi
  └─ logo + “Kasir” + nama merchant + tombol tema
kartu aksi mengambang (overlap hero)
  ├─ “Masuk hari ini” + nominal besar + jumlah transaksi
  ├─ Tunjukkan QRIS (statis)
  └─ Buat nominal (dinamis)
kartu nominal
  ├─ label + biaya
  ├─ nominal besar + kursor + tombol “Hapus” (selalu terlihat)
  ├─ chip nominal cepat
  ├─ keypad 3×4
  └─ CTA “Buat QRIS”
kartu status notifikasi (hanya Android)
kartu QRIS utama / menunggu (2 kolom)
kartu transaksi terakhir
```

Aturan:

- Hero memakai `.bg-brand-gradient`; hanya hero ini yang boleh gradasi di kasir.
- Kartu aksi menumpuk hero dengan `-mt-12` dan `shadow-float`.
- CTA “Buat QRIS” oranye; saat nonaktif tetap oranye redup, bukan abu.
- Keypad 48px per tombol, angka 21px, tabular.
- Pending charge membuka layar QR dinamis, bukan sheet bertumpuk.

### 6.3 QRIS (statis & dinamis)

Satu layar untuk dua mode. `mode` ditentukan dari data: charge = dinamis,
profil = statis.

```
header: kembali + judul mode
segmented: Pakai Nominal | Tunjukkan Kode
kartu gradasi teal
  ├─ nominal (dinamis) atau nama merchant (statis)
  ├─ kartu putih QRIS
  │   ├─ wordmark QRIS + GPN + badge STATIS/DINAMIS
  │   ├─ QR besar
  │   └─ nama merchant + NMID
  ├─ dinamis: countdown mm:ss oranye + “Perbarui QR”
  └─ statis: “Simpan QR” | “Bagikan QR”
aksi sekunder: salin payload (dinamis)
“Batalkan QRIS” (dinamis) dan “Selesai”
```

Aturan:

- Segmen aktif oranye; segmen nonaktif abu terang.
- Kartu QR memakai `.bg-teal-gradient` + `shadow-float`.
- QR selalu putih murni, rasio 1:1, tanpa logo di tengah.
- Countdown memakai `m:ss`, bukan jumlah detik mentah.
- Mode statis default; mode dinamis hanya dari nominal kasir.

### 6.4 Riwayat

```
hero gradasi: logo + Riwayat + subjudul + muat ulang
kartu ringkasan putih (menumpuk hero)
  ├─ “Masuk hari ini” + nominal + jumlah transaksi
  └─ rata-rata + perlu tinjau
filter: Semua / Tinjau / Cocok QRIS (pill oranye saat aktif)
grup per hari
  ├─ judul hari + total masuk + jumlah entri
  └─ kartu putih berisi baris transaksi
        logo brand + sumber + waktu + nominal hijau
```

Aturan:

- Riwayat memakai hero gradasi yang sama dengan kasir dan setelan; kartu
  ringkasan menumpuk hero dengan `-mt-10`.
- Di tablet, ringkasan dan filter di kolom kiri, daftar transaksi di kolom
  kanan; daftar mulai di bawah hero (`md:pt-10`).
- Nominal masuk memakai `--paid` dengan tanda `+`.
- Setiap baris punya logo brand asli dari `public/brands/`; fallback ke inisial.
- Baris yang perlu ditinjau memakai `--review`, bukan merah.
- Detail transaksi dibuka sebagai sheet: nominal besar, status, metadata dua
  kolom, teks mentah monospace, aksi status.

### 6.5 Setelan

```
hero gradasi biru → teal
  ├─ logo + “Setelan” + subjudul
  └─ tombol simulator
kartu merchant putih (menumpuk hero)
  ├─ ikon toko + nama QRIS + merchant · kota
  └─ status notifikasi + aksi (Simulator / Aktifkan)
dua kartu: Tema | Keamanan
grup menu: Notifikasi, QRIS, Riwayat & data, Lainnya
```

Aturan:

- Setelan memakai hero gradasi yang sama dengan kasir dan riwayat.
- Kartu merchant menumpuk hero dengan `-mt-10` dan `shadow-float`.
- Subhalaman setelan memakai `SubpageHero`: hero gradasi ringkas berisi tombol
  kembali, label mikro, judul, subjudul, dan slot aksi. Kartu pertama menumpuk
  hero dengan `-mt-10`; di tablet hero lebih pendek (`md:pb-8`) dan kartu mulai
  di bawahnya (`md:mt-0`).
- QRIS saya memakai hero gradasi ringkas (tombol kembali, judul, subjudul)
  dengan kartu QRIS utama menumpuk hero.
- Daftar menu tetap berupa baris, bukan grid, agar mudah dipindai.
- Status memakai teks + titik; jangan hanya warna.
- Kartu QRIS utama menampilkan QR asli, badge “QRIS utama”, merchant, kota, dan
  NMID; QRIS cadangan tampil sebagai kartu kecil dua kolom.

### 6.6 Simulator (`/dev`)

```
hero SubpageHero: “Alat bantu” / “Simulator”
kartu status layanan: ikon, platform, mesin suara, muat ulang
chip contoh notifikasi (geser horizontal)
kartu input: paket, template, judul, teks, big text
kartu hasil parsing: nominal, keyakinan, pengirim, keputusan, alasan
tombol “Proses & simpan” + “Suara”
panel spool (hanya Android)
catatan dedupe satu baris
```

Aturan:

- Tablet: input di kolom kiri, hasil parsing dan spool di kolom kanan.
- Chip contoh memakai `brand-soft`; chip aktif memakai `--brand`.
- Jangan menampilkan payload mentah panjang; ringkas jadi dua kolom metadata.
- Ingest tetap memakai dedupe produksi dan menulis ke riwayat nyata, tetapi
  jangan menampilkan catatan dedupe/ingest di layar; itu detail internal.

### 6.7 Data & cadangan

```
hero SubpageHero: “Setelan” / “Data & cadangan”
4 kartu hitungan: transaksi, QRIS, sumber, tagihan
grup Ekspor: cadangan JSON, transaksi CSV
grup Pembersihan: hapus riwayat, reset semua data
catatan satu baris: ekspor lokal, tanpa unggah
```

Aturan:

- Kartu hitungan 2 kolom di ponsel dan 4 kolom di tablet.
- Reset wajib lewat konfirmasi kata `HAPUS`; merah hanya untuk reset.
- “Hapus riwayat” tidak menghapus QRIS dan setelan.
- Ekspor tidak boleh memanggil jaringan.

### 6.8 Suara & pengumuman

```
hero SubpageHero: “Suara” / “Suara & pengumuman”
kartu mesin suara: Sistem / Piper, pilihan aktif brand
kartu kalimat: preset, template kustom, daftar token
kartu karakter suara: kecepatan, nada, volume
kartu pratinjau: tombol “Putar” + chip nominal
catatan satu baris
```

Aturan:

- Pilihan aktif memakai `--brand`, bukan `--paid`; hijau tetap khusus uang.
- Slider memakai aksen brand; nilai ditulis sebagai teks.
- Jangan memutar suara otomatis saat halaman dibuka.
- Template hanya berisi token yang didokumentasikan.

### 6.9 Keamanan

```
hero SubpageHero: “Setelan” / “Keamanan”
kartu status PIN: status, aksi aktifkan/ubah/kunci/nonaktifkan
grup Catatan: penjelasan PIN + tautan Data & cadangan
catatan sesi PIN satu baris
```

Aturan:

- PIN tidak bisa dipulihkan; satu-satunya jalan adalah reset data.
- Status terkunci memakai `--review`, bukan merah.
- Layar kasir dan pengumuman tetap berjalan tanpa PIN.

### 6.10 Tentang SoundQR

```
hero SubpageHero: “Lainnya” / “Tentang SoundQR”
kartu identitas: logo, nama, versi, pengembang, paket, platform
kartu “Tanpa jaringan” dan “Data tetap di perangkat”
riwayat versi: kartu per rilis + badge versi + tanggal + 3–5 poin
```

Aturan:

- Riwayat versi ditulis untuk pengguna, bukan changelog teknis. Sumbernya
  `app/lib/releases.ts`, bukan `CHANGELOG.md`.
- Jangan menampilkan hash commit, daftar dependensi, atau lisensi pihak ketiga
  di layar utama; lisensi cukup di repositori.
- Versi terbaru diberi badge “Terbaru”; tanggal memakai bahasa Indonesia.
- Di tablet, identitas dan kartu info di kiri, riwayat versi di kanan.

### 6.11 Sheet dan dialog

- Sheet naik dari bawah, radius atas 24px, latar `--surface`.
- Header: judul 16–17px + deskripsi 11.5–12.5px.
- Aksi utama di bawah, aksi sekunder sebagai teks.
- Tidak ada sheet di atas sheet.

---

## 7. Motion

| Elemen | Durasi | Easing |
| --- | --- | --- |
| Ganti langkah onboarding | 180ms | `ease-out` |
| Buka/tutup sheet | 200ms | `ease-out` |
| Angka berubah | 120ms | `ease-out` |
| Tekan tombol | 100ms | `ease-out` |

- Translasi maksimum 8px.
- Tidak ada bounce atau animasi loop dekoratif.
- Hormati `prefers-reduced-motion`.

---

## 8. Aksesibilitas

- Target sentuh minimum 44×44px.
- Tombol ikon wajib punya `aria-label`.
- Status wajib punya teks; warna hanya penguat.
- Kontras teks minimum AA; teks putih di atas gradasi minimal 75% opasitas.
- Fokus terlihat memakai `--ring` (2px, offset 2px).
- Toggle memakai `role="switch"` + `aria-checked`.
- Angka uang dibacakan sebagai teks lengkap oleh pembaca layar.

---

## 9. Copywriting

- Bahasa Indonesia, kalimat pendek, tanpa hiperbola.
- Label teknis huruf kecil dan monospace.
- Contoh:
  - “Masuk hari ini”
  - “Menunggu pembayaran”
  - “Akses notifikasi belum aktif”
- Jangan memakai tanda seru di status.
- Jangan menyebut “AI” kecuali memang fitur AI.
- Jangan menaruh catatan teknis berulang di layar kasir atau QR; jelaskan
  batasan sekali di Tentang SoundQR.

---

## 10. Implementasi

### Peta komponen

| Area | Komponen |
| --- | --- |
| Onboarding | `OnboardingStep`, `OnboardingIntro`, `OnboardingArt`, `FeatureArt` |
| Kasir | `CashierHero`, `CashierAmountPad`, `AmountKeypad`, `CashierNotice`, `CashierPendingCharges`, `CashierRecent` |
| QRIS | `pages/qr/[id].vue`, `QrCanvas`, `QrisProfileList`, `QrisDetailSheet` |
| Riwayat | `HistoryHero`, `HistorySummary`, `TransactionFilterBar`, `TransactionList`, `TransactionItem`, `BrandMark` |
| Setelan | `SettingsHero`, `SettingsAccountCard`, `SettingsMenu`, `SourceList` |
| Subhalaman | `SubpageHero`, `StorageSummary`, `DataExportGroup`, `DataCleanupGroup`, `VoiceEnginePicker`, `VoiceTemplatePicker`, `VoiceTuning`, `VoicePreview`, `SecurityStatusCard` |
| Simulator | `SimulatorStatus`, `FixturePicker`, `SimulatorInput`, `ParseResultCard`, `SpoolPanel` |
| Rilis | `app/lib/releases.ts` (catatan rilis untuk pengguna) |
| Atom | `Money`, `Button`, `BentoTile`, `TileLabel`, `BrandMark`, `AppLogo` |

### Definition of done

- Gradasi hanya pada hero (kasir, setelan, subhalaman, onboarding), ringkasan
  riwayat, dan kartu QR.
- Nominal tabular dan terbaca di terang maupun gelap.
- Onboarding selesai tanpa membaca paragraf panjang dan tanpa tombol demo.
- QRIS utama terlihat seperti identitas toko.
- Logo brand dimuat dari `public/brands/`, bukan jaringan.
- Ponsel 390px dan tablet 834px sama-sama tanpa gulir horizontal atau kartu
  yang terpotong.
- `npm run typecheck`, `npm test`, dan `npm run smoke` hijau.

---

## 11. Referensi

- [QRIS for All: Empowering Micro-Vendors](https://dribbble.com/shots/26945225-QRIS-for-All-Empowering-Micro-Vendors)
  — gradasi biru/teal, kartu putih, aksen oranye, QRIS sebagai pusat layar.
- [AI Mobile App Onboarding Screens](https://dribbble.com/shots/26172693-AI-Mobile-App-Onboarding-Screens)
  — satu ide per layar, ilustrasi hero, progres segmen.
