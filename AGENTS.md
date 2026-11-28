# AGENTS.md

Panduan untuk agen otomatis dan kontributor manusia.

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Nuxt dev server (SPA, hash routing). |
| `npm test` | Vitest: parser notifikasi, QRIS, terbilang. |
| `npm run typecheck` | `nuxt typecheck` (vue-tsc). Wajib hijau sebelum commit. |
| `npm run smoke` | Smoke test browser via Playwright + Chrome lokal. Butuh dev server. |
| `npm run generate` | Build SPA statis ke `.output/public`. |
| `npm run cap:sync` | Generate lalu `cap sync android`. |
| `npm run android:debug` | Sync + `gradlew assembleDebug`. |

JDK: `C:\Users\bayur\.jdks\temurin-21.0.7+6`. Android SDK:
`C:\Users\bayur\AppData\Local\Android\Sdk`.

## Peta kode

- `app/lib/db/database.ts` — satu-satunya tempat membuka SQLite. Jangan buat koneksi lain.
- `app/lib/db/repo.ts` — semua query. Halaman tidak boleh menulis SQL langsung.
- `app/lib/db/schema.ts` — migrasi berurutan; tambah migrasi baru, jangan ubah yang lama.
- `app/lib/notif/` — parser murni (tanpa DOM/SQLite), mudah diuji.
- `app/lib/qris/` — TLV/CRC/konversi murni. `scan.ts` satu-satunya bagian yang menyentuh kamera.
- `app/lib/tts/` — perakit teks. Pemutaran suara ada di `useTts`/native.
- `android/.../NeuralTts.java` — suara neural on-device (sherpa-onnx + Piper VITS).
- `android/.../VoiceModel.java` — unduh dan ekstrak model suara sekali pakai.
- `app/lib/native.ts` — kontrak plugin `SoundQrNative`. Implementasi Android harus cocok.
- `app/lib/ingest.ts` — pipeline notifikasi → transaksi → pencocokan tagihan.
- `app/composables/` — state + aksi per layar (`useCashier`, `useNotificationSources`,
  `useQrisProfiles`, `useTransactionReview`, `useVoiceSettings`, `useDataBackup`,
  `useSecuritySettings`, `useSettingsHome`, `useOnboarding`, `useSimulator`).
- `app/components/organisms/` — satu bagian layar per file; page tidak menyimpan
  markup besar.
- `shared/notification-templates.json` — sumber template untuk web dan Android.
- `scripts/sync-shared.mjs` — salin `shared/` ke aset Android.

## Aturan keras

1. **Offline.** Jangan tambah dependensi yang memanggil jaringan saat runtime, CDN,
   Google Fonts, atau telemetri. Satu-satunya pengecualian adalah unduhan sekali
   pakai model suara neural; setelah tersimpan, pengumuman tetap tanpa jaringan.
2. **Satu penulis SQLite.** Hanya JS yang menulis database. Layanan native menulis
   event ke spool JSONL; JS mengonsumsinya.
3. **Jangan menaruh logika bisnis di template.** Pindahkan ke `lib/` atau composable.
4. **Parser harus tetap murni.** `parseNotification()` tidak boleh I/O.
5. **Uji dulu perubahan parser.** Tambah fixture di `shared/fixtures/notifications.json`
   dan pastikan `tests/notification.test.ts` menangkap regresi.
6. **Jangan hapus data pengguna tanpa konfirmasi eksplisit.** Reset harus lewat kata
   `HAPUS`.
7. **Nominal adalah integer rupiah.** Jangan pakai float untuk uang.
8. **Hash routing.** Semua navigasi memakai path Nuxt; jangan hard-code `#/`.
9. **v-model.** Komponen input memakai `defineModel`; pertahankan pola itu.
10. **Aksesibilitas.** Tombol ikon butuh `aria-label`; status pakai teks, bukan warna saja.
11. **Atomic design.** Page hanya menyusun organism + memanggil composable; target
    < 150 baris. Logic state/aksi ke `app/composables/`, blok UI berulang ke
    `app/components/organisms/`. Jangan menambah markup domain baru langsung di page.

## Gaya kode

- TypeScript strict, tanpa `any` baru.
- Vue 3 `<script setup lang="ts">`, urutan: import → state → computed → fungsi → lifecycle.
- Nama file komponen PascalCase; halaman lowercase.
- Tailwind utilitas langsung; token warna lewat `main.css` (`bg-paper`, `text-ink`,
  `border-hairline`, `text-paid`, `bg-review-soft`).
- Teks UI berbahasa Indonesia, kalimat pendek, tanpa hiperbola.

## Anti-slop (ringkas)

- Tidak ada gradien neon, glassmorphism, pill di mana-mana, emoji dekoratif, atau
  bayangan berlebihan.
- Satu aksen hijau (`--paid`) untuk status uang masuk. Merah hanya untuk bahaya.
- Angka uang selalu tabular. Label teknis monospace dan huruf kecil.
- Lihat `DESIGN.md` di root untuk aturan lengkap (bento kasir, token, blueprint layar).

## Commit

Format Conventional Commits, atomik:

```
feat(web): kasir dengan keypad dan QR dinamis
fix(db): transaksi web tidak boleh nested
docs: tambah catatan konversi QRIS
feat(android): listener notifikasi dan spool JSONL
```

Satu commit = satu perubahan logis. Jalankan `npm run typecheck` dan `npm test`
sebelum commit yang menyentuh kode.

## Jebakan yang sudah ditemui

- `qrcode` menulis `style.width/height` inline; reset ke `100%` setelah render.
- jeep-sqlite (web) membungkus setiap `run`/`execute` dengan transaksi sendiri.
  Gunakan `withTransaction()` di `database.ts`; jangan kirim `BEGIN` mentah.
- `sql.js` harus versi 1.11.0 agar cocok dengan `jeep-sqlite` 2.8.0.
- `size-full` pada canvas kalah oleh inline style dari `qrcode`.
- `.safe-top` menimpa `pt-*`; header memakai arbitrary padding sebagai gantinya.
- Nuxt memperingatkan `NUXT_E4011` karena `<NuxtPage>` dirender setelah boot; aman.
