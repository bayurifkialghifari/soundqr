# Desain

Sumber kebenaran desain ada di **[`DESIGN.md`](../DESIGN.md)** di root proyek.

Dokumen itu memuat arah **bento kasir**, token warna, tipografi, grid, blueprint
layar (onboarding, kasir, QRIS, riwayat, setelan), aturan motion, dan checklist
anti-slop.

Ringkasan cepat:

- Satu hero per layar, maksimal satu kartu gelap, grid 2 kolom.
- Merah `--brand` hanya untuk identitas QRIS; hijau `--paid` hanya untuk uang
  masuk; merah `--danger` hanya untuk tindakan merusak.
- Nominal selalu tabular dan besar.
- Tanpa gradien neon, glassmorphism, emoji dekoratif, atau bayangan tebal.

File ini sengaja tidak menduplikasi isi agar tidak ada dua aturan yang
bertentangan. Ubah `DESIGN.md`, bukan file ini.
