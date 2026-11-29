# Jumlah mahasiswa aktif UGM

29 November 2026. [Tangkapan layar](../shots/mahasiswa-resmi/INDEX.md)

## Sumber

Angka utama di Akademik & Kemahasiswaan memakai jumlah **60.103 mahasiswa aktif** per Desember 2025. Total diterbitkan UGM dan cocok dengan penjumlahan delapan kategori. [Laporan Kinerja UGM 2025, halaman 2, Gambar 7](https://ppid.ugm.ac.id/wp-content/uploads/sites/253/2026/02/LAPKIN-UGM-2025-FINAL-PPID.pdf#page=22)

| Jenjang | Mahasiswa aktif |
| --- | ---: |
| Sarjana (S1) | 35.259 |
| Sarjana Terapan (D4) | 6.437 |
| Magister (S2) | 11.236 |
| Doktor (S3) | 3.044 |
| Profesi | 2.364 |
| Spesialis | 1.453 |
| Subspesialis | 72 |
| Non-gelar | 238 |
| **Total** | **60.103** |

## Cakupan

- Tampilan utama memakai agregat dari publikasi resmi UGM yang disimpan di kode beserta tautan ke halaman sumber. Tanggal pendataan tampak di layar dan pada rincian setiap angka.
- Publikasi yang dipakai merinci jumlah di tingkat universitas dan per jenjang. Statistik lengkap pada Data UGM memerlukan akses masuk. Filter per prodi, jalur masuk, dan penerima KIP memakai snapshot akademik yang dipilih pengguna melalui tombol **Lihat rincian snapshot**. Label pada tampilan itu mengikuti sumber data yang aktif. [Panduan Data UGM](https://data.ugm.ac.id/panduan)
- Pembanding lama di layar kalibrasi mengikuti angka publik yang dibulatkan untuk TA 2025/2026. Agregat Desember tidak digunakan sebagai pengganti data per prodi untuk penghitungan UKT. [Beranda Data UGM](https://data.ugm.ac.id/)

## Verifikasi

- Gambar asli diperiksa pada halaman 22 PDF. Delapan angka berjumlah 60.103.
- Build, 115 tes unit, dan lima tes E2E lulus. Biome mencatat 24 peringatan dan 3 info yang sudah ada.
- Chromium pada lebar 1440, 1280, 390, dan 320 px menampilkan data tanpa overflow halaman atau temuan axe kategori serious dan critical. Halaman berfungsi dengan koneksi keluar diblokir di browser.
- Panggilan AI 0. Biaya AI Rp0.
