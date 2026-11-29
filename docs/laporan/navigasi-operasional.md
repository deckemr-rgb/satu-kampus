# Navigasi dan analisis operasional

29 November 2026. [Tangkapan layar](../shots/navigasi-operasional/INDEX.md)

## Perubahan

- Menu utama dikelompokkan menjadi Operasional kampus, Perencanaan kebijakan, dan Pengelolaan data. Perencanaan UKT Rp0 memiliki rute baru. Tautan lama dialihkan ke rute tersebut.
- Keuangan menampilkan pendapatan, beban, dan selisihnya. Anggaran & Belanja mencakup realisasi, anggaran, sisa, dan serapan. Referensi laporan konsolidasian serta alur penghematan ke perencanaan UKT dapat diakses dari halaman belanja.
- Akademik & Kemahasiswaan menampilkan mahasiswa aktif dan penerima KIP per program studi. Filter mencakup tahun akademik, unit, jenjang, dan jalur masuk.
- Riset & Kemitraan menggunakan pos kontrak, kerja sama, dan hibah pada snapshot keuangan.
- Perhitungan modul berlangsung di server dengan data agregat snapshot aktif. Setiap metrik dapat dibuka untuk melihat rumus, cakupan filter, label, dan ID snapshot.

## Keputusan dan batas

- Modul keuangan memakai tahun terbaru yang tersedia pada snapshot. Filter tersimpan pada URL. Cakupan penelitian memakai pos keuangan yang tersedia. Atribut proyek, mitra, dan overhead belum tersedia pada snapshot.
- Anggaran, sisa anggaran, dan serapan memerlukan anggaran yang lengkap pada cakupannya. Serapan memakai anggaran positif sebagai penyebut.
- Lingkup pekerjaan ini meliputi navigasi dan analisis operasional yang tersedia dari data saat ini. Penyimpanan skenario, ekspor PDF, rincian lanjutan belanja, dan koneksi produksi masih tercatat di [rencana](../PLAN.md).

## Verifikasi lokal

| Pemeriksaan | Hasil |
| --- | --- |
| Pemeriksaan tipe, Biome, dan Vitest | Lulus. 115 tes unit. Biome melaporkan 24 peringatan dan 3 info yang sudah ada. |
| Build produksi dan uji browser | Lulus. Empat tes E2E mencakup navigasi, filter snapshot, jejak angka, dan pengalihan tautan lama. |
| Tata letak dan axe pada Chromium | Lulus pada cakupan desktop 1440 px, proyektor 1280 px, serta viewport seluler 390 dan 320 px. Tidak ada temuan serious atau critical di layar yang diperiksa. |
| Rekonsiliasi data | Kontrak 2024 melalui snapshot lokal menunjukkan Rp905.823.894.461, sesuai angka rujukan proyek. |
| Koneksi dan biaya | Pemeriksaan memakai loopback. Upaya akses registry npm diblokir. Panggilan AI 0, biaya AI Rp0. |
