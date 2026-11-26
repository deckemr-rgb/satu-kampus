# Arsitektur aplikasi

## Batas komponen

Halaman App Router memanggil layanan peran dan domain. Layanan membaca snapshot agregat yang diotorisasi dan memanggil mesin hitung TypeScript murni. Komponen presentasi menerima nilai rupiah utuh dan jejak input melalui AngkaTerjejak. Data domain membawa label dan sumber hingga dialog dan cetak.

Aliran impor adalah konektor → validasi Zod → normalisasi satuan → snapshot beserta baris agregat dalam satu transaksi → aktivasi snapshot → pencatatan audit. Jika transaksi gagal, snapshot aktif sebelumnya tetap tersedia. Kunci domain dan hash isi menghindari impor ganda. Perubahan skenario menyimpan snapshot dan hasil lama untuk perbandingan atau hitung ulang eksplisit.

| Batas | Tanggung jawab |
|---|---|
| src/app | /demo, /demo/ringkasan, simulator dan katalog, operasional, sumber-data, /sambung |
| src/fitur | Alur pengguna serta presentasi per domain, tanpa pemilihan vendor/konektor |
| src/lib/konektor | Factory berdasarkan env per domain. Dummy, Csv, Rest tiruan dan SqlReadOnly berbagi kontrak |
| src/lib/db | SQLite server-only, satu koneksi lazy global, WAL, busy_timeout 5000, foreign keys dan migrasi Drizzle |
| src/lib/simulator | hitungCelah, hitungSkenario, ujiTekanan, ringkasPaket. Input snapshot dan parameter eksplisit |
| src/lib/auth | Scope peran dan fakultas, termasuk Server Action, unduhan dan akses URL langsung |
| src/lib/ai | Memo dan tanya data. Simulator lokal deterministik tanpa kunci, Live dengan tool use dan validasi angka |
| src/data | Konstanta terverifikasi, katalog bersumber, seed deterministik dengan hash dump kanonik |

## Hubungan tabel

- unit → prodi. Identitas prodi tetap lintas snapshot. Satuan akademik berbeda dari direktorat, RS dan entitas anak.
- snapshot → mahasiswa_agregat, tarif, keuangan_bulanan, posisi_keuangan dan katalog_eksternal. Gunakan kunci unik pada grain domain plus snapshot. Bulan, tahun, jenjang, jalur dan kelompok UKT tervalidasi.
- skenario mereferensikan snapshot, kebijakan, asumsi, urutan tuas dan hasil berjejak untuk kedua mode. audit mencatat mutasi skenario, ekspor dan aktivitas konektor.
- pemakaian_ai mencatat kemampuan, hari, token dan biaya agregat. Rahasia hanya di env server.

## Konektor dan keamanan

Pemilihan implementasi memakai env per domain. CSV wajib menyebut satuan, format nominal, dan nomor baris jika ditolak. REST dan SQL menggunakan server/replika tiruan lokal, akses baca dan pembatas host. Permintaan dari Dekan difilter di server sebelum agregasi. Simpan data per prodi/unit dan jangan simpan baris individu. CSP nonce, pengecekan Origin dan pengujian kebocoran nilai kenari masuk S6.

## Operasi lokal dan gerbang

S1a mematok versi §4, Node 24, dev loopback port 3000 dan uji produksi loopback port 3100. Tes unit, Biome, tsc dan build offline menjadi gerbang kerangka. Dummy dan CSV berbagi suite kontrak. Mesin diuji terhadap nilai hitung tangan, kalibrasi seed, waktu hitung ≤150 ms dan uji tekanan. Playwright menguji perjalanan rapat dan akses dekan. Axe, console dan CSP diperiksa pada halaman sesungguhnya.

## Artefak S0

Folder pratinjau berisi studi desain interaktif lokal dengan aset yang disimpan bersama. Preview dapat dibuka melalui index.html atau server loopback. Tidak ada API aplikasi, basis data dan kredensial pada studi desain. SVG ikon berasal dari [Phosphor](https://github.com/phosphor-icons/core). Lambang berasal dari [Brand Office UGM](https://brand.ugm.ac.id/brand-guideline/). Foto berasal dari [Filosofi Gedung Pusat UGM](https://ugm.ac.id/id/berita/22299-filosofi-gedung-pusat-ugm/).
