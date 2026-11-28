# S2a · Mesin hitung (TDD)

28 November 2026. [Cara menjalankan](../../README.md#mesin-hitung)

## Hasil

Mesin hitung UKT Rp0 ada di `src/lib/simulator` sebagai fungsi murni: tanpa I/O, jam, acak, DB, atau implementasi konektor (diuji statis). Tes ditulis lebih dulu dari kasus hitung tangan SPEC.md dan dijalankan sampai merah sebelum setiap modul diisi.

| Berkas | Isi |
|---|---|
| `tipe.ts` | Skema Zod `Skenario`, `TuasDipilih` (delapan tuas), `Asumsi`, serta tipe `AngkaTerjejak`, `HasilSkenario`, `RincianCelah`, `Tekanan`, `RingkasanPaket` |
| `air-terjun.ts` | Satu tahun langkah 3–8 §7.1: tuas berurutan `min(sisa, kapasitas)`, kelebihan terpisah, alokasi surplus dibatasi surplus baseline positif, imbal hasil dana abadi terakhir, cadangan dan saldo dana abadi |
| `celah.ts` | Basis per prodi × kelompok × tingkat × Mandiri dari TA terakhir, `hitungCelah` sampai prodi dan fakultas, kedua mode, KIP, IPI, persen Rp0, efek lanjutan Mandiri |
| `baseline.ts` | Proyeksi pendapatan dan beban per kategori dari tahun data terakhir, posisi awal dari tutup buku terakhir, `asumsiBawaan` dari tren 2023→2024 |
| `skenario.ts` | `hitungSkenario`: kapasitas setiap tuas dari data, tahun antara tutup buku dan horizon, kedua mode, jejak pada setiap angka, peringatan efek lanjutan |
| `tekanan.ts` | Lima `TEKANAN_SIAP`, `ujiTekanan`, `ringkasPaket` |
| `src/fitur/ukt/paket.ts` | Lima paket awal dari SPEC dengan arah masing-masing, tanpa label unggulan |

Skrip `npm run sim:paket` mencetak ringkasan kelima paket dan kelima uji tekanan pada data seed. Belum ada layar baru; layar UKT dibangun di S2b, jadi tidak ada tangkapan layar untuk tahap ini.

## Bukti gerbang

| Gerbang | Hasil |
|---|---|
| Kasus hitung tangan SPEC.md | Lulus, kelimanya persis: KIP dan IPI 92/99; surplus dan dana abadi sisa 10, surplus akhir −10, cadangan −5, dana abadi 200; kelebihan 30/20, surplus akhir 20, saldo 104; tahun kedua defisit −13 dan kebutuhan 13; empat kohor 100 tiap tahun dan 25/50/75/100 |
| Fokus #1 (tuas melebihi sisa celah) | Lulus. Kelebihan dicatat terpisah dan tidak menaikkan surplus akhir. Invarian `dipakai + kelebihan = kapasitas` diuji pada semua paket dan tekanan |
| Fokus #2 (cadangan habis di tengah horizon) | Lulus. Cadangan berlanjut −67, −149, −231, −313 tanpa dipotong dan tanpa galat, dengan tanda `cadanganNegatif` |
| Daftar unit §14 | Lulus: dana abadi selalu terakhir walau dikirim pertama (hasil identik), pokok tidak turun (saldo baru ≥ saldo lama + setoran pada semua paket × tekanan), tuas 7 tidak menambah surplus akhir, prioritas alokasi saat tuas surplus dipindah, cadangan negatif, KIP termasuk celah, kedua mode selalu ada, `hapusIpi` menambah celah sebesar IPI Mandiri tahun itu |
| Uji tekanan | Lulus. Kelima tekanan diuji pada data kecil yang dihitung tangan (tahun defisit pertama dan kebutuhan cadangan) dan dijalankan pada kelima paket dengan invarian terjaga |
| Kaitan dengan kalibrasi | Celah semua kelompok tanpa pertumbuhan sama persis dengan pendapatan UKT S1 reguler TA 2025/2026 hasil `pendapatanUktTahunan` (Rp367,7 M), dan rincian per prodi berjumlah sama dengan total |
| Kinerja ≤150 ms | Lulus. Hitung ulang setelah tuas digeser: median 1,09 ms, maksimum 2,4 ms (tujuh kali, data seed penuh, horizon 2027–2035). Hitungan pertama termasuk penyiapan basis 37 ms |
| `npm run check` | Lulus. tsc bersih, Biome 0 galat (24 peringatan dan 3 info yang sudah ada sejak S1a di `dasbor.css` dan `format.ts`), Vitest 115 tes di 15 berkas (60 tes baru untuk simulator) |
| `npm run build` | Lulus tanpa peringatan |
| Tanpa jaringan | `check` dan `build` dijalankan dengan pemuat awal loopback S1a. Lulus |
| `npm run test:e2e` | Belum relevan. Tidak ada layar yang berubah; E2E alur rapat menjadi gerbang S2b |

## Angka

60 tes simulator baru, 115 tes unit total. Hitung ulang 1,09 ms. Panggilan AI 0, biaya AI Rp0.

Hasil pada data seed dengan asumsi bawaan (semua Simulasi):

| | Nilai |
|---|---|
| Celah semua kelompok, semua angkatan | Rp367,7 M per tahun |
| Cadangan awal horizon (kas + investasi 2024, ditambah surplus 2025 dan proyeksi 2026) | Rp1.054,5 M |
| Dana abadi awal horizon (2024 ditambah imbal hasil 5% yang diinvestasikan ulang) | Rp475,8 M |
| Surplus baseline tanpa kebijakan 2027 / 2029 / 2030 / 2031 | Rp115,1 M / Rp11,4 M / −Rp44,8 M / −Rp104,2 M |

| Paket | Rp0 penuh (semua / baru) | Tahun defisit (semua) | Cadangan terendah (semua) | Kepastian |
|---|---|---|---|---|
| Efisiensi dulu | 2030 / di luar horizon | 2030–2031 | Rp865,3 M (2031) | 0,50 |
| Kemitraan dan riset | 2030 / di luar horizon | 2030–2031 | Rp886,1 M (2031) | 0,47 |
| Filantropi dan sumber eksternal | 2031 / di luar horizon | 2030–2031 | Rp880,9 M (2031) | 0,30 |
| Bertahap hati-hati (sampai 2035) | 2033 / di luar horizon | 2030–2035 | −Rp269,9 M (2035) | 0,50 |
| Cepat penuh | 2027 / 2030 | 2030–2031 | Rp992,3 M (2031) | 0,44 |

Kepastian adalah rata-rata berbobot rupiah dari tuas yang dipakai (tinggi 1, sedang 0,5, rendah 0).

## Keputusan agent

1. **Tahun t setara TA t/t+1.** Celah tahun t dihitung dari struktur angkatan TA terakhir di snapshot: baris dengan tingkat k mewakili angkatan t − k. Dua semester per tahun.
2. **Kelompok 1–2.** Mahasiswanya sudah Rp0 secara pribadi dan terhitung di persen Rp0 sejak awal. Bayaran KIP-nya masuk celah sejak langkah pembebasan pertama dimulai. Sakelar `kipDihentikan` (bawaan ya) menentukan apakah bayaran KIP ikut hilang. Bila tidak, porsi KIP keluar dari celah.
3. **IPI** dihitung untuk mahasiswa baru Mandiri non-KIP. Efek lanjutan Mandiri menaikkan jumlah angkatan Mandiri yang masuk setelah kelompoknya bebas (bawaan nonaktif, dengan peringatan).
4. **Kapasitas tuas:**
   - efisiensi adalah persen × beban kategori per unit atau seluruh unit, dengan pagu;
   - overhead dan margin adalah persen tambahan atas pendapatan kontrak, serta atas RS & klinik dan entitas anak;
   - tarif dihitung atas UKT IUP S1 dan S2/S3 Internasional/Eksekutif. S2/S3 Reguler hanya masuk bila dibuka, dengan peringatan;
   - sumbangan tumbuh dari tahun awal horizon;
   - eksternal memakai titik rendah, tengah, atau tinggi dari rentang. Satu tuas eksternal memakai kepastian terendah sumbernya.
5. **Kepastian bawaan tuas:** efisiensi, overhead, tarif, alokasi surplus, dan dana abadi sedang. Margin dan sumbangan rendah.
6. **Tanpa tuas dana abadi**, imbal hasil tidak dipakai dan diinvestasikan ulang. Setoran dana abadi diperlakukan sebagai uang dari luar (wakaf atau donasi), sehingga tidak mengurangi surplus.
7. **Tahun antara tutup buku dan horizon** (2025 data, 2026 proyeksi) menambah cadangan sebesar surplus baseline, dan hasil dana abadi diinvestasikan ulang.
8. **Uji tekanan "surplus seperti 2023"** membatasi surplus baseline paling tinggi sebesar margin 2023. Tes awal saya membuatnya menjadi nilai tetap, tetapi pada data seed hasilnya malah lebih ringan daripada baseline di tahun-tahun akhir. Tekanan tidak boleh memperbaiki keadaan, jadi aturannya diubah dengan tes merah lebih dulu.
9. **Pembulatan.** Setiap nilai hasil proyeksi dibulatkan ke rupiah utuh sekali per kategori per tahun. Rincian per kelompok, prodi, dan komponen dibagi dengan metode sisa terbesar sehingga jumlahnya sama dengan total.
10. **Label.** Hasil mesin berlabel Simulasi. Cadangan dan dana abadi awal memakai label posisi tutup buku bila tidak ada tahun antara.
11. Paket Filantropi memuat tuas eksternal kosong sampai katalog S4 tersedia. Tidak ada sumber eksternal yang dikarang.

## Belum selesai

- Layar UKT (ringkasan celah, penyusun, air terjun, tabel dua mode, banding, simpan, ekspor PDF, Fokus #5) di S2b.
- `muatDataBasis` membuat objek baru setiap permintaan, sehingga tembolok basis per objek belum berguna di server. Di S2b saya akan menyimpan tembolok per id snapshot (hitungan pertama 37 ms, masih di bawah target).
- Tuas eksternal menunggu katalog S4.

## Risiko

- Asumsi bawaan sangat menentukan hasil. Tren 2023→2024 untuk biaya (personil +13%, barang dan jasa +11%) dan pendapatan (+11% s.d. +23%) jauh di atas batas, sehingga hampir semuanya terpotong ke 6%. Pendapatan UKT tetap datar karena jumlah mahasiswa turun 1,4% (dibatasi 0%) dan tarif SK tidak berubah. Akibatnya surplus baseline sendiri, sebelum kebijakan apa pun, menjadi defisit mulai 2030, sehingga semua paket menunjukkan defisit 2030–2031. Lihat pertanyaan 1.
- Tekanan kontrak −20% hanya menurunkan pendapatan, tanpa menurunkan beban yang terkait kontrak, sehingga kebutuhan cadangan mode semua angkatan besar (Rp446–597 M pada empat paket berhorizon lima tahun, Rp3.031 M pada Bertahap hati-hati sampai 2035). Itu batas atas yang konservatif.
- Rumus §7.1 menambahkan imbal hasil dana abadi yang dipakai ke surplus akhir. Bila hasil investasi dana abadi sudah tercatat di "pendapatan lainnya" pada data sungguhan, terjadi hitung ganda. Perlu dicek saat konektor keuangan sungguhan dipetakan.

## Pertanyaan untuk pemilik

1. **Asumsi bawaan.** Usulan bawaan: biarkan seperti sekarang (tren 2023→2024 dibatasi 2–6%, pertumbuhan mahasiswa dan tarif dari data) dan tampilkan jelas di panel Asumsi S2b. Alternatifnya, batasi inflasi biaya dan pertumbuhan pendapatan pada laju yang sama (misalnya 4%) agar baseline tidak menurun dengan sendirinya.
2. **Bayaran KIP setelah UKT Rp0.** Usulan bawaan: bayaran KIP dianggap berhenti dan masuk celah (`kipDihentikan` ya), sesuai SPEC. Sakelar tetap tersedia di penyusun skenario.
3. **Kepastian bawaan tuas** (butir 5 di atas). Usulan bawaan: pakai daftar ini sampai ada masukan dari Direktorat Keuangan.

## Berikutnya

S2b · Layar UKT: ringkasan celah dan penelusuran sampai prodi, penyusun skenario, grafik air terjun, tabel dua mode, paket opsi, uji tekanan, banding, simpan, ekspor PDF, dan peringatan snapshot (Fokus #5).
