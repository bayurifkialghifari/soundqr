export interface ReleaseNote {
  version: string
  date: string
  title: string
  highlights: string[]
}

/**
 * Catatan rilis untuk pengguna. Tulis dengan bahasa sehari-hari, bukan istilah
 * teknis; `CHANGELOG.md` tetap dipakai untuk riwayat pengembangan.
 */
export const releases: ReleaseNote[] = [
  {
    version: '0.5.6',
    date: '1 Desember 2026',
    title: 'Atur sendiri jendela anti-repost',
    highlights: [
      'Pilihan jendela anti-repost kini termasuk Nonaktif, 15 detik, dan 30 detik.',
      'Pilih Nonaktif bila ingin setiap repost notifikasi tetap dibacakan.',
      'Pembayaran berulang dengan nominal sama tetap dicatat dan dibacakan semua, apa pun setelannya.',
    ],
  },
  {
    version: '0.5.5',
    date: '1 Desember 2026',
    title: 'Pembayaran dengan nominal sama tidak hilang',
    highlights: [
      'Rp1.000 yang masuk dua atau empat kali kini dicatat dan diumumkan semua, tidak lagi hanya yang pertama.',
      'Anti-duplikat memakai identitas notifikasi (key dan waktu posting), bukan sekadar nominal dan teks.',
      'Notifikasi yang persis sama karena repost tetap diabaikan agar tidak dobel.',
      'Riwayat tidak lagi menganggap pembayaran baru sebagai transaksi lama.',
    ],
  },
  {
    version: '0.5.4',
    date: '1 Desember 2026',
    title: 'Pulihkan pembacaan tanpa buka-buka',
    highlights: [
      'Tombol "Pulihkan sekarang" di Setelan → Sumber notifikasi untuk menghubungkan ulang pembacaan secara manual.',
      'Tombol menampilkan status proses dan memberi tahu bila izin perlu diperiksa ulang.',
      'Watchdog 15 menit dan pemulihan otomatis tetap berjalan seperti 0.5.3.',
    ],
  },
  {
    version: '0.5.3',
    date: '1 Desember 2026',
    title: 'Notifikasi tetap terbaca seharian',
    highlights: [
      'Pembacaan notifikasi tidak lagi mati setelah aplikasi ditutup atau didiamkan lama.',
      'Aplikasi memeriksa sendiri setiap 15 menit dan menyalakan ulang pembacaan bila sistem mematikannya.',
      'Pembacaan juga dipulihkan otomatis setelah HP di-restart atau aplikasi diperbarui.',
      'Suara pengumuman ikut dinyalakan ulang bila mesin suara perangkat berhenti.',
      'Di Setelan → Sumber notifikasi, status "Pulihkan" muncul bila izin aktif tetapi layanannya sedang mati.',
    ],
  },
  {
    version: '0.5.2',
    date: '1 Desember 2026',
    title: 'Basis data stabil dan suara cadangan',
    highlights: [
      'Aplikasi tidak lagi menampilkan “Basis data gagal dibuka” di sebagian HP.',
      'Cadangan otomatis Android dimatikan supaya data tidak rusak saat dipulihkan. Ekspor manual di Setelan → Data tetap ada.',
      'Setelan → Suara memberi tahu bila perangkat tidak punya suara Indonesia.',
      'Suara neural kini terdengar juga di tablet yang sebelumnya senyap.',
      'Pratinjau suara menampilkan pesan bila suara tidak bisa diputar, tidak diam saja.',
    ],
  },
  {
    version: '0.5.1',
    date: '28 November 2026',
    title: 'Nama merchant tidak terpotong',
    highlights: [
      'Nama merchant dan kota bisa diisi ulang saat menambah QRIS, jadi tidak lagi tampil terpotong.',
      'Isi QR tetap sama; isian baru hanya untuk tampilan aplikasi.',
      'Nama panjang di kartu QRIS membungkus dua baris.',
    ],
  },
  {
    version: '0.5.0',
    date: '28 November 2026',
    title: 'Kunci aplikasi dan ikon asli',
    highlights: [
      'PIN kini diminta saat aplikasi dibuka, bukan hanya saat membuka Setelan.',
      'Ikon aplikasi asli muncul saat menambah sumber notifikasi.',
      'Tombol PIN lebih lebar dan tidak berdesakan.',
      'Kartu akses notifikasi di onboarding langsung membuka setelan Android.',
    ],
  },
  {
    version: '0.4.0',
    date: '28 November 2026',
    title: 'Suara neural Indonesia',
    highlights: [
      'Suara neural Indonesia: unduh sekali 21 MB, lalu tetap jalan tanpa internet.',
      'Suara neural bisa dipilih, dicoba, dan dihapus dari Setelan → Suara.',
      'Pengumuman neural tidak lagi terpotong di tengah kalimat.',
      'Ikon baru yang lebih sederhana: hijau tua dengan tanda QR dan gelombang suara.',
      'Bawaan sistem tetap menjadi suara awal; suara neural dipilih sendiri.',
      'Panduan baterai kini lewat batas baterai aplikasi, tanpa tombol yang tidak jalan.',
    ],
  },
  {
    version: '0.3.0',
    date: '28 November 2026',
    title: 'Baterai jujur dan suara pilihan',
    highlights: [
      'Status optimasi baterai kini mengikuti pengecualian optimasi Android.',
      'Panduan baterai baru: pengecualian optimasi dan batas baterai aplikasi.',
      'Listener meminta dipasang ulang saat aplikasi dibuka lagi.',
      'Suara pengumuman bisa dipilih dari suara offline yang terpasang di perangkat.',
      'Preset karakter suara: Normal, Berat, dan Ringan.',
      'Ikon aplikasi dan layar pembuka baru.',
      'Istilah “Suara sebelum pengumuman” menggantikan “Cengkreng”.',
    ],
  },
  {
    version: '0.2.0',
    date: '27 November 2026',
    title: 'Tampilan baru yang lebih rapi',
    highlights: [
      'Tampilan baru dengan gradasi biru–teal dan kartu yang lebih bersih.',
      'Kasir lebih cepat: nominal, QRIS statis, dan QRIS dinamis dalam satu layar.',
      'Riwayat pembayaran dengan ringkasan harian dan filter.',
      'Setelan sumber notifikasi, suara, QRIS, dan keamanan dirapikan.',
      'Logo asli aplikasi pembayaran muncul di riwayat dan sumber notifikasi.',
    ],
  },
  {
    version: '0.1.0',
    date: '20 November 2026',
    title: 'Rilis pertama',
    highlights: [
      'Soundbox QRIS offline untuk Android.',
      'Membaca notifikasi pembayaran dari 10 aplikasi populer.',
      'Membuat QRIS dinamis dari nominal yang diketik di kasir.',
      'Pengumuman suara dalam bahasa Indonesia.',
      'Data tersimpan di perangkat, tanpa akun dan tanpa internet.',
    ],
  },
]

export const appVersion = releases[0]?.version ?? '0.0.0'
