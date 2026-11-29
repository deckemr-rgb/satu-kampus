# Rencana Satu Kampus

## Tujuan

Pimpinan dapat menilai celah UKT Rp0, pilihan sumber pendanaan dan konsekuensi per tahun dalam satu rapat. Bukti penerimaan akhir adalah alur demo kurang dari 15 menit, jejak hitung sampai input, serta gerbang mutu pada §14 [prompt](PROMPT.md).

## Progres · 29 November 2026

- Ringkasan pimpinan menampilkan pratinjau kampus interaktif di samping tren keuangan, dengan indikator Mahasiswa Aktif UGM per Desember 2025. [Tampilan dan verifikasi](laporan/ringkasan-kampus.md)

- S0. Desain dibaca, sumber dicocokkan, lingkungan diperiksa. [Spesifikasi](SPEC.md), [arsitektur](ARCHITECTURE.md), [draf instruksi proyek](AGENTS.draft.md) dan [laporan](laporan/S0.md) tersedia.
- Atas permintaan visual pada percakapan ini, [pratinjau lokal](pratinjau/index.html) dapat dipakai untuk meninjau tata letak dan interaksi. Implementasi aplikasi Next.js dimulai di S1a.
- ✓ S1a → ✓ S1b. Kerangka, data, konektor, snapshot, seed dan kalibrasi selesai. Tarif Profesi masih Estimasi (keputusan pemilik ditunggu).
- ✓ S2a → S2b. Mesin hitung selesai dengan TDD dari kasus hitung tangan. Berikutnya layar penyusunan, penyimpanan, perbandingan, dan ekspor skenario.
- Navigasi dikelompokkan menjadi operasional kampus, perencanaan kebijakan, dan pengelolaan data. Empat layar analisis membaca agregat dari snapshot lokal aktif. [Laporan perubahan navigasi dan modul](laporan/navigasi-operasional.md)
- Tampilan utama Akademik menggunakan jumlah mahasiswa aktif dari Laporan Kinerja UGM 2025. [Sumber dan verifikasi data mahasiswa](laporan/mahasiswa-resmi.md)
- Peta Kampus 3D menampilkan 21 lokasi interaktif dengan panel fakultas dan rektorat. [Cakupan, data, dan verifikasi peta](laporan/peta-kampus.md)
- Perencanaan UKT Rp0 menampilkan sebaran tarif per fakultas dengan balok 3D, matriks 2D, dan rincian sumber. [Metode dan verifikasi sebaran UKT](laporan/sebaran-ukt.md)
- Proyeksi tahunan UKT Rp0 membandingkan mahasiswa dan penerimaan UKT S1 Reguler dengan kelompok lain termasuk seluruh IUP, lalu menguji lima opsi pendanaan pada jadwal yang sama. [Metode dan verifikasi proyeksi](laporan/pendanaan-ukt.md)
- Tabel subsidi silang menampilkan status kecukupan UKT Rp0, alokasi surplus ke operasional, dan tiga opsi target impas saat operasi defisit. [Kelayakan dan opsi operasional](laporan/subsidi-silang-ukt.md)
- Keuangan menyediakan AI Auditor untuk memeriksa laporan contoh dan menelusuri bukti temuan dalam tabel dan PDF bersorotan. [Cakupan dan verifikasi](laporan/ai-auditor.md)
- S3 → S4. Hubungkan operasional dan ringkasan, lalu kurasi sedikitnya 15 sumber pendanaan dan cegah hitung ganda.
- S5 → S6. Pasang AI simulasi dan penjaga angka, otorisasi, audit, CSP, dan konektor tiruan.
- S7 → S8. Ukur aksesibilitas, waktu hitung, cetak serta alur rapat. Tambahkan modul P1 dan P2.

## Temuan

### Pembaruan 28 November 2026 (S2a)

S2a selesai. Mesin hitung murni di `src/lib/simulator`: kelima kasus hitung tangan SPEC.md lulus persis, Fokus #1 dan #2 lulus, dan invarian (dana abadi terakhir, pokok tidak turun, tuas 7 tidak menambah surplus, kelebihan terpisah) diuji pada lima paket × lima uji tekanan. Hitung ulang median 1,09 ms pada data seed penuh. 115 tes unit lulus, dan build berhasil tanpa jaringan. [Laporan S2a](laporan/S2a.md)

Temuan: dengan asumsi bawaan (tren 2023→2024 dibatasi 2–6%), biaya tumbuh 6% per tahun sementara UKT datar, sehingga surplus baseline tanpa kebijakan menjadi defisit mulai 2030. Semua paket mewarisi defisit itu. Keputusan asumsi bawaan ditanyakan ke pemilik. Uji tekanan "surplus seperti 2023" diubah menjadi batas atas agar tidak pernah memperbaiki baseline.

### Pembaruan 28 November 2026

S1b selesai. Seed deterministik (SHA-256 dump kanonik sama di tiga proses terpisah), semua target kalibrasi §6.2 lulus, dan tes kontrak lulus untuk Dummy, dua format Csv, serta Rest ke server tiruan. Halaman Sumber data membaca snapshot aktif dari SQLite. 55 tes unit dan 3 tes browser lulus, dan build berhasil tanpa jaringan. [Laporan S1b](laporan/S1b.md) · [Tangkapan layar](shots/S1b/INDEX.md)

Temuan: batas kalibrasi §6.2 saling menekan. Agar SPP+UKT seluruh jenjang tetap dalam ±3%, UKT S1 reguler harus berada di bagian bawah rentang tarif, S2/S3 di bawah proporsi lama (masih dalam ±2 pp), dan tarif IUP turun ke batas Rp20 jt. Tahap aktif berikutnya adalah S2a (mesin hitung, TDD).

### Pembaruan 27 November 2026

S1a selesai. Runtime Node 24.22.3 berada dalam folder proyek. Kerangka Next.js sudah menjalankan lima layar, komponen Angka dan alur contoh S0 dengan identitas UGM. Empat tes unit dan dua tes browser lulus, serta build produksi berhasil dengan koneksi keluar diblokir. [Laporan S1a](laporan/S1a.md) · [Tangkapan layar](shots/S1a/INDEX.md)

Tahap aktif berikutnya adalah S1b untuk seed, data agregat, konektor dan snapshot. Cakupan tarif Profesi masih perlu diselesaikan sebelum kalibrasi seluruh jenjang.

### Catatan awal S0

Node pada PATH adalah v22.23.0. Pemasangan kerangka menunggu tahap S1a dan pemilihan runtime 24.x. Berkas tarif memuat 861 baris dengan tiga nilai jenjang. SK mencantumkan tarif Profesi pada lampiran tersendiri.

## Catatan keputusan

- 28 November (S2a): tahun t setara TA t/t+1 dari struktur angkatan TA terakhir. Bayaran KIP kelompok 1–2 masuk celah sejak langkah pertama (sakelar `kipDihentikan`). Tanpa tuas dana abadi, imbal hasil diinvestasikan ulang. Setoran dana abadi dianggap dana luar. Kepastian berbobot rupiah memakai bobot tinggi 1, sedang 0,5, rendah 0. Tuas eksternal kosong sampai katalog S4.

- 28 November (S1b): kontrak konektor ditambah `prodi()`, `tahunAkademik()`, `posisi()` tanpa parameter, dan `label` per baris tarif/posisi. Tarif Profesi berlabel Estimasi sampai lampiran SK diekstrak. Impor CSV menolak seluruh berkas bila ada satu galat. Tarikan dengan hash isi yang sama mengaktifkan kembali snapshot lama. Proyek memakai ESM (`"type": "module"`) dan TypeScript target ES2022.

- Instruksi pengguna tanggal 26 November menetapkan logo dan palet UGM. Ketentuan visual lama pada dokumen masukan digantikan khusus untuk prototipe ini. Identitas riset tetap tercantum.
- Folder tujuan mengikuti §5, yaitu `E:\satu-kampus`. Bahan asli tetap berada di folder dengan spasi.
- Contoh bulanan, kebijakan, dan proyeksi diberi label Simulasi atau Asumsi. Hanya angka yang jejaknya sudah cocok diberi label Resmi.
- Selisih antara desain dan prompt pada urutan efisiensi, alokasi surplus dan hasil dana abadi diselesaikan dengan mengikuti §7.1 prompt. Aturan prioritas umum dan pengecualian tuas 7 dijelaskan dalam SPEC.

## Hasil dan retrospektif

Pratinjau memisahkan pengalaman membaca tahun buku dari menguji proyeksi. Uji coba S0 mencakup interaksi dan keterbacaan. Ketepatan seed, mesin penuh, batas akses, ekspor rapat dan waktu tugas pengguna akan diukur di tahap pemiliknya.
