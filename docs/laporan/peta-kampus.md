# Peta Kampus 3D UGM

29 November 2026. [Tangkapan layar](../shots/peta-kampus/INDEX.md)

## Hasil

- Peta Bulaksumur memodelkan lokasi perwakilan 18 fakultas, dua sekolah, dan rektorat. Sudut pandang dapat diputar, diubah ke tampilan atas, diperbesar, atau difokuskan ke gedung pilihan. Kamera dan diagram menghormati preferensi pengurangan gerak. [Denah UGM 2023](https://geo.ugm.ac.id/wp-content/uploads/sites/13/2023/12/Peta-Lingkungan-Kampus-Universitas-Gadjah-Mada-2023.pdf)
- Panel fakultas berisi mahasiswa, kurikulum, tren keuangan bulanan, UKT, rencana dekan, permohonan fakultas, dan KPI tahunan. Rektorat memuat administrasi, 11 IKU universitas dengan pencapaian 2025, dan pemilih 12 direktorat. [Laporan Kinerja UGM 2025, Gambar 33](https://ppid.ugm.ac.id/wp-content/uploads/sites/253/2026/02/LAPKIN-UGM-2025-FINAL-PPID.pdf#page=77) · [Direktori UGM](https://ugm.ac.id/id/direktori/)
- UKT resmi SNBP, SNBT, dan Seleksi Mandiri TA 2026/2027 mencakup enam kelompok pada 71 program sarjana dan 22 program sarjana terapan. Ekstrak mempertahankan nominal per kelompok sesuai tabel. Data tarif yang dimuat melalui konektor dapat dilihat pada pilihan Snapshot akademik. [Tabel Admisi UGM](https://admissions.ugm.ac.id/v26/uang-kuliah-tunggal-ukt-tahun-2026/)

## Data dan batas

- Posisi gedung mewakili setiap unit berdasarkan denah 2023. Dimensi dan bentuk gedung merupakan ilustrasi. Canvas berjalan lokal dari geometri yang disimpan di aplikasi.
- Angka mahasiswa resmi tersedia untuk Geografi, Filsafat, FEB, Sekolah Vokasi, dan Sekolah Pascasarjana berdasarkan laporan masing-masing. Periode dan cakupan ditampilkan di dialog sumber. Total universitas 60.103 menggunakan Laporan Kinerja UGM per Desember 2025.
- Keuangan unit dan indikator serapan, jumlah mahasiswa di luar publikasi yang diverifikasi, serta sebagian daftar prodi memakai snapshot aktif dan label sumber. Dokumen kurikulum yang diverifikasi ditautkan di panel terkait.
- Geografi menampilkan sejumlah agenda dan target tahunan yang diterbitkan, dengan realisasi KPI sampai triwulan II 2025. Contoh rencana lain dan permohonan berlabel Contoh. KPI strategis fakultas lain dan target tahunan direktorat menunggu data unit. Indikator serapan muncul jika tersedia di snapshot.
- Aplikasi peta memakai salinan lokal dari data publik. Tautan sumber dibuka atas tindakan pengguna.

## Verifikasi

- 115 tes unit dan tujuh tes Playwright lulus. Cakupan browser mencakup klik permukaan gedung, direktori ponsel, kontrol kamera, grafik, dan penelusuran UKT.
- Chromium pada lebar 1440, 1280, 390, dan 320 px tidak menunjukkan overflow atau temuan axe kategori serious/critical pada tampilan peta yang diperiksa.
- Panggilan AI 0. Biaya AI Rp0.
