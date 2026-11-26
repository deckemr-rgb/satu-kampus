# Satu Kampus

Dasbor tata kelola Universitas Gadjah Mada. Pada S1a, aplikasi Next.js menyediakan lima layar interaktif dengan angka historis dan contoh simulasi dari desain S0. [Rencana dan batas tahap](docs/PLAN.md)

## Menjalankan aplikasi

Gunakan Node 24.22.x. Di mesin proyek ini, Node 24.22.3 tersedia secara portabel pada drive E. Dari folder proyek, jalankan perintah berikut di PowerShell untuk memilih runtime pada sesi terminal tersebut.

```powershell
$runtimeKampus = "$PWD\.local\node-v24.22.3-win-x64"
$env:Path = "$runtimeKampus;$env:Path"
node -v
```

Pada checkout baru, gunakan Node sesuai `.nvmrc`, lalu jalankan `npm ci` dan `npm run pw:install` sekali. Chromium ditempatkan dalam proyek.

| Keperluan                 | Perintah                   |
| ------------------------- | -------------------------- |
| Pengembangan di loopback  | `npm run dev`              |
| Tipe, Biome dan tes unit  | `npm run check`            |
| Build produksi            | `npm run build`            |
| Tes browser setelah build | `npm run test:e2e`         |
| Melihat hasil build       | `npm run start -- -p 3100` |

Buka `/demo` untuk masuk ke ringkasan. Server pengembangan memakai port 3000 secara bawaan. Jika dipakai, pilih port kosong dengan `npm run dev -- -p 3101`. Tes browser mengelola server produksi sendiri dan membutuhkan port 3100 kosong.

Konfigurasi opsional tersedia di [.env.example](.env.example). Demonstrasi S1a berjalan lokal, termasuk logo, ikon dan foto gedung. [Bukti visual](docs/shots/S1a/INDEX.md)
