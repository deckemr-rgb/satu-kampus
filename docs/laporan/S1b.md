# S1b · Data dan konektor

28 November 2026. [Bukti visual](../shots/S1b/INDEX.md) · [Cara menjalankan](../../README.md)

## Hasil

Data agregat kini masuk lewat konektor yang bisa ditukar dan disimpan sebagai snapshot berjejak di SQLite.

- **Angka resmi** di `src/data/resmi.ts`, masing-masing dengan sumber, tanggal akses, dan rumus untuk angka turunan.
- **Kontrak konektor** di `src/lib/konektor/tipe.ts` dengan skema Zod. Tidak ada tipe yang memuat baris per orang. Pola nama kolom per orang (NIM, NIK, NIP, email, dan sejenisnya) ditolak di impor dan diperiksa di skema DB.
- **Seed deterministik** di `src/data/seed/`: 18 fakultas, 2 sekolah, 6 unit non-akademik, 286 prodi (72 S1, 29 di antaranya dengan IUP, 12 SV, 112 S2, 53 S3, 30 Spesialis, 7 Profesi). Dua tahun akademik: 2024/2025 untuk kalibrasi pendapatan 2024, dan 2025/2026 sebagai tahun berjalan. Keuangan bulanan per unit 2023–2025.
- **Konektor** Dummy, Csv, dan kerangka Rest dengan server tiruan lokal. Pemilihan lewat `KONEKTOR_AKADEMIK` dan `KONEKTOR_KEUANGAN`. Kode di `src/app` dan `src/fitur` tidak mengimpor implementasi konektor (diuji).
- **Snapshot**: tarik → validasi Zod → periksa rujukan → simpan dalam satu transaksi → aktifkan → audit. Isi yang sama (hash SHA-256 kanonik) tidak membuat snapshot baru.
- **Halaman `/demo/sumber-data`** dibaca saat permintaan. Isinya konektor terpilih per domain, snapshot aktif, kalibrasi snapshot terhadap angka resmi (setiap angka lewat `<Angka>` dengan label dan cara hitung), riwayat snapshot, dan daftar sumber resmi.
- Skrip: `db:seed`, `data:tarik`, `data:contoh-impor`, `server:tiruan`, `db:generate`.

## Bukti gerbang

| Gerbang | Hasil |
|---|---|
| Dump kanonik identik dua kali | Lulus. Tes mengisi dua DB dalam memori secara terpisah. Tiga proses `db:seed` terpisah (termasuk satu dengan jaringan diblokir) menghasilkan SHA-256 yang sama: `c5398b3c923c3027d98c82f68848cb0ab17e64ac1d66c3d8d2a1e39a1012a14e` |
| Semua target kalibrasi §6.2 | Lulus, lihat tabel di bawah |
| Tes kontrak konektor | Lulus untuk Dummy, Csv rupiah/polos, Csv juta/id-ID/titik koma, dan Rest ke server tiruan (dengan pemetaan field dan satu respons 503 di awal untuk menguji coba ulang). Keempatnya menghasilkan hash isi yang identik |
| Fokus #3 (CSV satuan juta, titik ribuan, baris kosong) | Lulus. Juta format id-ID dikonversi persis dengan BigInt. Baris kosong dilaporkan sebagai peringatan. Baris rusak dilaporkan dengan nomor baris dan kolom, lalu seluruh impor ditolak. Manifest tanpa satuan ditolak, sehingga tidak ada nilai ×1.000.000 yang lolos diam-diam |
| `npm run check` | Lulus. tsc bersih, Biome 0 galat (24 peringatan CSS dan format bawaan S1a), Vitest 55 tes di 7 berkas |
| `npm run build` | Lulus tanpa peringatan. `/demo/sumber-data` menjadi rute Partial Prerender |
| Tanpa jaringan | `check`, `build`, dan `db:seed` dijalankan dengan pemuat awal S1a yang menolak koneksi TCP ke host selain loopback. Semua lulus. Satu-satunya upaya yang ditolak adalah pemeriksaan versi npm ke `registry.npmjs.org`, sama dengan S1a |
| `npm run test:e2e` | 3 tes Chromium lulus (2 dari S1a + 1 baru). Tes baru memeriksa konektor dan snapshot aktif, jejak angka Resmi dan Simulasi, riwayat snapshot, axe WCAG A/AA tanpa pelanggaran serius/kritis, 0 galat konsol, dan 0 permintaan ke luar origin |
| Alur nyata lewat skrip | `data:contoh-impor` lalu `data:tarik` dengan Csv mengaktifkan ulang snapshot yang sama (hash identik dengan Dummy). Satu nilai `12.5` yang sengaja dirusak ditolak dengan pesan berisi nomor baris dan saran perbaikan, dengan exit code 1 |

### Kalibrasi

| Target §6.2 | Hasil dummy | Batas |
|---|---|---|
| Mahasiswa aktif TA 2025/2026 | 64.179 | 65.000 ±2% |
| Proporsi jenjang (SV/S1/S2/S3/Profesi/Spesialis) | 10,0/61,5/18,2/3,8/4,0/2,4% | data lama ±2 pp |
| IUP aktif | 4.248 | 4.000–4.600 |
| Mahasiswa baru 2025 S1 / vokasi | 8.728 / 1.901 | sama persis dengan berita PIONIR |
| SPP+UKT 2024 dari mahasiswa × tarif | Rp1.118,1 M (+1,96%) | Rp1.096,6 M ±3% |
| UKT S1 reguler per tahun | Rp384,1 M (2024/25), Rp367,7 M (2025/26) | Rp300–400 M |
| Pendapatan dan beban 2024 per kategori | sama persis | ±1% |
| Surplus 2024 dan 2023 | sama persis | ±1% |

Per prodi S1 reguler juga diuji: kelompok 1–2 10–25%, kelompok 3–5 25–40%, KIP 8–15% dan hanya di kelompok 1–2, tarif kelompok 6 Rp7,5–24,7 jt, kelompok 3/4/5 = 25/50/75%, Mandiri ≈1,4×, IPI Rp0–100 jt, tarif yang dibayar KIP = kelompok 3. Tarif S2/S3/Spesialis berlabel Resmi dicocokkan ke baris SK 666/2025.

## Angka

55 tes unit, 3 tes browser. Seed penuh 1,7–2,6 detik untuk 28.542 baris (21.052 akademik, 7.490 keuangan). Waktu hitung simulator belum diukur karena mesinnya dibangun di S2a. Panggilan AI 0, biaya AI Rp0.

## Keputusan agent

1. **Kontrak konektor sedikit diperluas dari §11.1.** `AkademikConnector` mendapat `prodi()` dan `tahunAkademik()`, karena layar dan penelusuran butuh nama prodi dan konektor perlu memberi tahu tahun yang tersedia. Baris mahasiswa dan tarif membawa `tahunAkademik`. `posisi()` mengembalikan semua tanggal tutup buku, bukan menerima satu tanggal. Baris tarif dan posisi membawa `label`, karena dalam satu snapshot ada nilai Resmi (SK 666, LK 2024) dan Estimasi/Simulasi.
2. **Tarif Profesi berlabel Estimasi.** Pertanyaan S0 belum dijawab. Saya memakai pilihan yang paling aman: tarif Profesi adalah dummy berlabel Estimasi, dan 861 baris SK tidak diubah.
3. **Kalibrasi ketat.** Batas §6.2 saling menekan. Agar SPP+UKT tetap dalam ±3%, S2 dan S3 ditempatkan di bawah proporsi lama tetapi masih dalam ±2 pp, total aktif 1,3% di bawah 65.000, dan tarif kelompok 6 berada di bagian bawah rentang. Tarif IUP dikalibrasi otomatis dan berhenti di batas bawah Rp20 jt untuk semua fakultas. Lihat pertanyaan 2.
4. **Keuangan bulanan sama persis dengan laporan**, lebih ketat dari ±1%. Total tahunan dibagi ke unit dan bulan dengan metode sisa terbesar. Kolom 2023 berasal dari bahan pembanding S0. Posisi kas 2023 berlabel Estimasi karena belum dicocokkan di S0. Tahun 2025 adalah proyeksi Simulasi.
5. **Prodi pascasarjana dipetakan ke fakultas menurut urutan halaman SK** (fakultas berurutan abjad). Halaman yang dipakai dua fakultas diselesaikan dengan pola nama. Prodi yang tidak cocok dengan pola membuat seed gagal, tidak ditebak.
6. **Impor CSV ketat.** Satu galat menolak seluruh impor, dan snapshot aktif sebelumnya tetap dipakai. Satuan nominal dan format angka wajib dinyatakan di `manifest.json`.
7. **Tarikan ulang dengan isi yang sama** mengaktifkan kembali snapshot lama. Waktu tarik snapshot tetap waktu aslinya; tarikan baru tercatat di tabel audit.
8. Kelompok UKT disimpan 0 di DB untuk "tidak berlaku" supaya bisa menjadi bagian kunci primer. Pemuat mengembalikannya menjadi `null`.
9. **Penyesuaian teknis:** `"type": "module"` di package.json (skrip memakai top-level await dan impor bernama lintas modul), `target` TypeScript ES2022 (literal BigInt), alias `server-only` di Vitest ke modul kosong bawaan Next, dan `drizzle/meta` dikecualikan dari Biome karena dihasilkan drizzle-kit. Tidak ada dependensi baru.
10. Kerangka Rest dan server tiruan dibuat sekarang karena tes kontrak §14 menuntutnya. Penjaga host sudah aktif: selain localhost ditolak kecuali `IZINKAN_HOST_LUAR=1`.

## Belum selesai

- Layar Ringkasan, Simulator, Paket, dan Operasional masih memakai contoh S0. Pemindahan ke snapshot dilakukan di S2b dan S3, setelah mesin hitung ada.
- Peringatan "data sudah diperbarui sejak skenario disimpan" (Fokus #5) menunggu tabel skenario di S2b.
- SqlReadOnly, tombol tarik ulang dari UI, pengganti peran, dan pembatasan konfigurasi konektor untuk Admin data menyusul di S6, karena butuh otorisasi di server.
- Rincian utilitas (listrik, air) sebagai subkategori barang dan jasa untuk §7.3 menyusul di S3.

## Risiko

- Daftar 72 prodi S1, porsi kelompok UKT, dan tarif kelompok 6 adalah susunan Simulasi. Bentuk sebaran data UGM sungguhan bisa berbeda dari batas §6.2, dan kalibrasinya sudah ketat.
- Pemetaan prodi pasca ke fakultas berbasis urutan halaman SK. Bila SK baru mengubah urutan, pemetaan harus ditinjau (seed akan gagal, bukan menebak).
- `muatDataBasis` membaca sekitar 28 ribu baris setiap kali halaman Sumber data dibuka. Untuk sekarang cepat, tetapi S2a perlu tembolok per snapshot sebelum target hitung ulang ≤150 ms diukur.

## Pertanyaan untuk pemilik

1. **Tarif Profesi.** Usulan bawaan: ekstrak lampiran Profesi SK 666/2025 di S4 bersamaan dengan kurasi katalog (izin jaringan diminta sekali). Sampai itu, tarif Profesi tetap Estimasi.
2. **Kalibrasi yang ketat.** Usulan bawaan: terima kondisi sekarang (semua target lulus, IUP di Rp20 jt). Alternatifnya, longgarkan salah satu batas, misalnya UKT S1 reguler menjadi Rp300–450 M. Itu memberi ruang bagi tarif IUP yang lebih beragam.
3. **Daftar prodi S1.** Usulan bawaan: pakai daftar Simulasi ini untuk demo pertama, lalu ganti dengan daftar dari data.ugm.ac.id bila ada kurasi data publik.

## Berikutnya

S2a · Mesin hitung (TDD): tes merah dulu dari contoh hitung tangan di SPEC.md, lalu `hitungCelah`, air terjun tuas, kedua mode peluncuran, cadangan, dana abadi, uji tekanan, paket, dan tes kinerja ≤150 ms pada data seed penuh. Fokus #1 dan #2.
