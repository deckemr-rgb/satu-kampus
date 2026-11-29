# Peta sebaran UKT per fakultas

29 November 2026. [Tangkapan layar](../shots/sebaran-ukt/INDEX.md)

## Hasil

- Halaman Perencanaan UKT Rp0 membuka peta balok 3D dan matriks 2D yang menunjuk rincian sama. Filter mencakup tahun akademik, fakultas atau sekolah, dan kelompok kebijakan. Peta mendukung preferensi pengurangan gerak.
- Sumbu pertama memuat fakultas serta sekolah, sumbu kedua memuat tujuh rentang nominal UKT per semester mulai dari Rp0. Tinggi balok mewakili jumlah mahasiswa. Skala tinggi dan intensitas dibentuk dari maksimum pada tahun akademik yang dipilih.
- Biru mewakili S1 Reguler, termasuk SNBP, SNBT, dan Mandiri. Emas mewakili mahasiswa Non-S1 Reguler, kelompok yang ditelaah untuk subsidi silang. Basis penyesuaian tarif di model mencakup S1 IUP serta S2/S3 Internasional dan Eksekutif.

## Sumber dan cakupan

- Setiap baris agregat mahasiswa dipadankan ke tarif menurut tahun akademik, prodi, jalur, dan kelompok UKT. Jumlah mahasiswa masuk satu rentang tarif kelompok. IPI dan pembayaran pemerintah untuk KIP berada di luar nominal UKT yang dipetakan.
- Mahasiswa tanpa padanan tarif dicatat di luar plot, termasuk bila nominal tidak tersedia pada tahun yang sama. Sel tanpa data unit diberi tanda, dan Rp0 memiliki rentang tersendiri.
- Pratinjau memakai snapshot contoh, dengan tahun akademik 2024/2025 dan 2025/2026. Tarif resmi Admisi 2026/2027 tersedia di Peta Kampus dan mempunyai cakupan berbeda dari agregat mahasiswa yang digunakan di sini.

## Verifikasi

- Dua tes baru memeriksa batas rentang, pemisahan jalur, KIP, dan pemadanan tarif lintas tahun. 117 tes unit, build, dan 8 tes browser lulus.
- Chromium diuji pada lebar 1440, 1280, 390, dan 320 px. Halaman bebas overflow horizontal dan wilayah peta bebas temuan axe kategori serious atau critical pada cakupan tersebut.
- Panggilan AI 0. Biaya AI Rp0.
