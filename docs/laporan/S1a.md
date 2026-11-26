# S1a · Kerangka aplikasi

27 November 2026. [Buka demo lokal](http://127.0.0.1:3100/demo) · [Bukti visual](../shots/S1a/INDEX.md) · [Cara menjalankan](../../README.md)

## Hasil

Kerangka Next.js App Router menyajikan ringkasan pimpinan, simulator, perbandingan paket, Operasional, dan Sumber data sebagai halaman React. Pilihan tahun dan skenario bertahan saat berpindah halaman. Tampilan menggunakan lambang UGM, palet biru dan emas, foto Balairung, serta pita prototipe dari desain S0.

Komponen Angka menampilkan nilai ringkas dan membuka nominal utuh, label, rumus, sumber dan identitas snapshot. Lencana bersumber dari shadcn/ui. Tombol shadcn dipakai pada alur mengirim asumsi Operasional. Nilai keuangan historis dan contoh simulasi berasal dari bahan S0. Konektor baru akan memasok data pada S1b.

## Lingkungan

- Node 24.22.3 portabel pada E, arsip unduhan Node diverifikasi terhadap SHA-256 yang diterbitkan. npm 11.19.1. Cache npm, runtime, dan berkas sementara ditempatkan pada drive E karena ruang kosong C sekitar 0,5 GB.
- Generator create-next-app 16.4.6 menggunakan TypeScript, App Router, Tailwind, Biome dan direktori src. Framework Next 16.4.6, React 19.3.1, Tailwind 4.3.5, TypeScript 6.0.3 dan shadcn CLI 4.23.1. Semua dependensi langsung dipatok dan memiliki lockfile.
- Vitest 5.1.2, Biome 2.6.9, Playwright serta axe disiapkan. Chromium tersimpan di node_modules proyek. Driver better-sqlite3 13.2.0 diuji dengan kueri SELECT pada basis data dalam memori.
- Aplikasi mengikat loopback. Produksi lokal disajikan pada port 3100. Port pengembangan bawaan 3000 sedang digunakan proses lain.

## Bukti gerbang

| Gerbang | Hasil |
|---|---|
| npm run check | Lulus. Tipe rute dibuat lebih dahulu, TypeScript lolos, Biome tanpa error, empat tes Vitest lulus. Ada 24 peringatan gaya CSS dari desain S0, terutama urutan spesifisitas selektor dan satu aturan cetak |
| npm run build | Lulus dengan Turbopack. Lima layar demo dapat dibangun dari aset lokal dan font sistem |
| Pemeriksaan tanpa akses internet | Mode offline npm aktif. Koneksi TCP Node ke host luar ditolak saat tes dan build, proxy HTTP/HTTPS diarahkan ke loopback tanpa layanan. Ada upaya koneksi registry npm yang ditolak. Build dan pengujian tetap berhasil. Pengujian ini tidak mengubah firewall Windows |
| npm run test:e2e | Dua tes Chromium pada build produksi lulus. Alur desktop memeriksa pengalihan /demo, pita prototipe, dua sumber angka, pergantian tahun serta dialog keyboard. Alur ponsel mengirim efisiensi 7% ke simulator, menjalankan uji tekanan dan membuka lima opsi |
| Aksesibilitas dan console | Pemindaian axe WCAG A/AA pada ringkasan desktop menemukan nol pelanggaran serius atau kritis. Pada alur ringkasan, nol galat console/halaman dan nol permintaan browser ke luar origin |
| Pemeriksaan visual | Ringkasan direkam di lebar 1440, 1280 dan 390 px. Tidak ada luapan horizontal pada ketiganya. Jejak surplus juga direkam |

## Batas dan keputusan

Proyeksi contoh mempertahankan model S0 agar alur antarlayar dapat diuji. Mesin simulator terkalibrasi, impor CSV, penyimpanan skenario, akses peran, dan integrasi AI memiliki tahap penerimaan tersendiri. Waktu hitung mesin penuh dan durasi rapat pengguna belum diukur. Jumlah panggilan model AI dan biaya API sama-sama nol.

Berikutnya S1b mencakup data, konektor, snapshot, seed dan kalibrasi. Pertanyaan dari S0 tetap berlaku pada tahap tersebut. Usulan untuk tarif Profesi ialah melengkapi lampiran SK serta memeriksa pemetaan prodi, jalur, dan kelompok sebelum memakainya untuk kalibrasi. S1a tidak memerlukan keputusan tambahan dari pemilik.
