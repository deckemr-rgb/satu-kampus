# Satu Kampus

Dasbor tata kelola Universitas Gadjah Mada. Ruang kerja mencakup ringkasan, analisis keuangan, anggaran dan belanja, akademik dan kemahasiswaan, riset dan kemitraan, perencanaan UKT Rp0, paket kebijakan, serta sumber data. Data agregat masuk lewat konektor yang bisa ditukar (Dummy, CSV, REST tiruan) dan disimpan sebagai snapshot berjejak di SQLite. [Rencana dan batas tahap](docs/PLAN.md)

## Menjalankan aplikasi

Gunakan Node 24.22.x. Di mesin proyek ini, Node 24.22.3 tersedia secara portabel pada drive E. Dari folder proyek, jalankan perintah berikut di PowerShell untuk memilih runtime pada sesi terminal tersebut.

```powershell
$runtimeKampus = "$PWD\.local\node-v24.22.3-win-x64"
$env:Path = "$runtimeKampus;$env:Path"
node -v
```

Pada checkout baru, gunakan Node sesuai `.nvmrc`, lalu jalankan `npm ci` dan `npm run pw:install` sekali. Chromium ditempatkan dalam proyek.

| Keperluan                             | Perintah                    |
| ------------------------------------- | --------------------------- |
| Pengembangan di loopback              | `npm run dev`               |
| Tipe, Biome dan tes unit              | `npm run check`             |
| Build produksi                        | `npm run build`             |
| Tes browser setelah build             | `npm run test:e2e`          |
| Melihat hasil build                   | `npm run start -- -p 3100`  |
| Isi ulang data dummy                  | `npm run db:seed`           |
| Contoh berkas impor CSV               | `npm run data:contoh-impor` |
| Tarik snapshot dari konektor terpilih | `npm run data:tarik`        |
| Server REST tiruan lokal              | `npm run server:tiruan`     |
| Ringkasan lima paket dan uji tekanan  | `npm run sim:paket`         |

Jalankan `npm run db:seed` sekali sebelum membuka aplikasi. Buka `/demo` untuk masuk ke ringkasan, dan `/demo/sumber-data` untuk status konektor dan snapshot. Server pengembangan memakai port 3000 secara bawaan. Jika dipakai, pilih port kosong dengan `npm run dev -- -p 3101`. Tes browser mengelola server produksi sendiri dan membutuhkan port 3100 kosong.

Konfigurasi opsional tersedia di [.env.example](.env.example). Demonstrasi S1a berjalan lokal, termasuk logo, ikon dan foto gedung. [Bukti visual](docs/shots/S1a/INDEX.md)

## Data dan konektor

Konektor dipilih per domain lewat `KONEKTOR_AKADEMIK` dan `KONEKTOR_KEUANGAN` (bawaan `dummy`). Untuk mencoba impor CSV:

```powershell
npm run data:contoh-impor
$env:KONEKTOR_KEUANGAN = 'csv'
npm run data:tarik
```

Folder impor wajib berisi `manifest.json` yang menyatakan satuan nominal (`rupiah`, `ribu`, `juta`, `miliar`) dan format angka (`id-ID` atau `polos`) per berkas. Baris rusak dilaporkan dengan nomor baris dan seluruh impor ditolak. Kolom data per orang (NIM, NIK, NIP, email, dan sejenisnya) ditolak. Isi yang sama dengan snapshot lama tidak membuat snapshot baru.

## Mesin hitung

`src/lib/simulator` berisi fungsi murni `hitungCelah`, `hitungSkenario`, `ujiTekanan` dan `ringkasPaket`. Masukannya `DataBasis` dari snapshot dan skenario eksplisit, keluarannya selalu memuat kedua mode peluncuran dengan jejak rumus dan input pada setiap angka. Paket awal ada di `src/fitur/ukt/paket.ts`. `npm run sim:paket` mencetak ringkasan paket pada data seed tanpa DB dan tanpa jaringan.
