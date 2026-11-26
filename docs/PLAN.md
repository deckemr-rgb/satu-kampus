# Rencana Satu Kampus

## Tujuan

Pimpinan dapat menilai celah UKT Rp0, pilihan sumber pendanaan dan konsekuensi per tahun dalam satu rapat. Bukti penerimaan akhir adalah alur demo kurang dari 15 menit, jejak hitung sampai input, serta gerbang mutu pada §14 [prompt](PROMPT.md).

## Progres · 26 November 2026

- S0. Desain dibaca, sumber dicocokkan, lingkungan diperiksa. [Spesifikasi](SPEC.md), [arsitektur](ARCHITECTURE.md), [draf instruksi proyek](AGENTS.draft.md) dan [laporan](laporan/S0.md) tersedia.
- Atas permintaan visual pada percakapan ini, [pratinjau lokal](pratinjau/index.html) dapat dipakai untuk meninjau tata letak dan interaksi. Implementasi aplikasi Next.js dimulai di S1a.
- S1a → S1b. Siapkan Node 24 dan kerangka, lalu validasi snapshot, pemetaan CSV, seed dan kalibrasi. Bereskan cakupan tarif Profesi sebelum kalibrasi pendapatan seluruh jenjang.
- S2a → S2b. Tulis tes merah dari contoh hitung tangan. Implementasikan mesin terlebih dahulu, lalu penyusunan, penyimpanan, perbandingan, dan ekspor skenario.
- S3 → S4. Hubungkan operasional dan ringkasan, lalu kurasi sedikitnya 15 sumber pendanaan dan cegah hitung ganda.
- S5 → S6. Pasang AI simulasi dan penjaga angka, otorisasi, audit, CSP, dan konektor tiruan.
- S7 → S8. Ukur aksesibilitas, waktu hitung, cetak serta alur rapat. Tambahkan modul P1 dan P2.

## Temuan

### Pembaruan 27 November 2026

S1a selesai. Runtime Node 24.22.3 berada dalam folder proyek. Kerangka Next.js sudah menjalankan lima layar, komponen Angka dan alur contoh S0 dengan identitas UGM. Empat tes unit dan dua tes browser lulus, serta build produksi berhasil dengan koneksi keluar diblokir. [Laporan S1a](laporan/S1a.md) · [Tangkapan layar](shots/S1a/INDEX.md)

Tahap aktif berikutnya adalah S1b untuk seed, data agregat, konektor dan snapshot. Cakupan tarif Profesi masih perlu diselesaikan sebelum kalibrasi seluruh jenjang.

### Catatan awal S0

Node pada PATH adalah v22.23.0. Pemasangan kerangka menunggu tahap S1a dan pemilihan runtime 24.x. Berkas tarif memuat 861 baris dengan tiga nilai jenjang. SK mencantumkan tarif Profesi pada lampiran tersendiri.

## Catatan keputusan

- Instruksi pengguna tanggal 26 November menetapkan logo dan palet UGM. Ketentuan visual lama pada dokumen masukan digantikan khusus untuk prototipe ini. Identitas riset tetap tercantum.
- Folder tujuan mengikuti §5, yaitu `E:\satu-kampus`. Bahan asli tetap berada di folder dengan spasi.
- Contoh bulanan, kebijakan, dan proyeksi diberi label Simulasi atau Asumsi. Hanya angka yang jejaknya sudah cocok diberi label Resmi.
- Selisih antara desain dan prompt pada urutan efisiensi, alokasi surplus dan hasil dana abadi diselesaikan dengan mengikuti §7.1 prompt. Aturan prioritas umum dan pengecualian tuas 7 dijelaskan dalam SPEC.

## Hasil dan retrospektif

Pratinjau memisahkan pengalaman membaca tahun buku dari menguji proyeksi. Uji coba S0 mencakup interaksi dan keterbacaan. Ketepatan seed, mesin penuh, batas akses, ekspor rapat dan waktu tugas pengguna akan diukur di tahap pemiliknya.
