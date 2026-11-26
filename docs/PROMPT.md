# Prompt Codex: Satu Kampus

Dasbor tata kelola untuk pimpinan Universitas Gadjah Mada. Bentuknya ekstensi: lapisan baru yang tersambung ke sistem UGM yang sudah ada lewat konektor (API key atau akses baca ke server), mengolah datanya, lalu menyajikan **banyak opsi kebijakan sebagai bahan pertimbangan** pimpinan. Fitur wajib: simulator jalan menuju **UKT Rp0 untuk seluruh mahasiswa S1 reguler**.

Disusun 26 November 2026 untuk OpenAI Codex di VS Code (Windows 11). Dasar: dokumen desain yang sudah disetujui (`docs/DESAIN.md`) dan pola kerja Prompt Mutu Kelas. Angka resmi di prompt ini sudah diverifikasi dari dokumen UGM pada tanggal itu (§6).

## Bagian 0 · Untuk pemilik proyek (agent mengabaikan bagian ini)

### 0.1 Pengaturan Codex

Sama dengan Mutu Kelas. File `%USERPROFILE%\.codex\config.toml`:

```toml
model = "gpt-6.2-astra"
model_reasoning_effort = "xhigh"
plan_mode_reasoning_effort = "xhigh"
model_reasoning_summary = "concise"
approval_policy = "on-request"
sandbox_mode = "workspace-write"
web_search = "cached"
file_opener = "vscode"
project_doc_max_bytes = 65536

[sandbox_workspace_write]
network_access = false

[windows]
sandbox = "elevated"
```

Mode izin: Auto (workspace-write + on-request). Jangan pakai Full access.
Setujui: npm install/npx, unduhan browser Playwright ke dalam proyek, menjalankan server lokal dan browser untuk tes, git commit, serta pencarian web di S0 dan S4 (kurasi data publik).
Tolak: menulis di luar folder proyek, mengubah pengaturan Windows, dan **setiap upaya menyambung ke server atau API UGM sungguhan**.

### 0.2 Persiapan (sekali saja)

- Node.js 24 LTS (24.22.x), Git, dan execution policy PowerShell seperti di Mutu Kelas (`node -v` harus v24).
- Drive C: Anda hampir penuh, jadi proyek ditaruh di E:. Folder tanpa spasi supaya alat build tidak bermasalah.
- Buat folder, salin bahan, dan buka VS Code:

```powershell
New-Item -ItemType Directory -Force E:\satu-kampus\docs\riset | Out-Null
Copy-Item "E:\satu kampus\Prompt Satu Kampus.md" E:\satu-kampus\docs\PROMPT.md
Copy-Item "E:\satu kampus\2026-11-26-satu-kampus-design.md" E:\satu-kampus\docs\DESAIN.md
Copy-Item "E:\satu kampus\data-riset\tarif-ukt-pasca-profesi-2025.json" E:\satu-kampus\docs\riset\
cd E:\satu-kampus
git init -b main
git add docs; git commit -m "Prompt dan desain Satu Kampus"
code .
```

- Kunci AI (boleh menyusul sampai S5): isi `ANTHROPIC_API_KEY` di `.env.local`. Pasang batas belanja bulanan di console. Tanpa kunci, fitur AI berjalan dalam mode simulasi.

### 0.3 Cara menjalankan

Di panel Codex, kirim:
`Baca docs/PROMPT.md mulai dari "## 1 · Konteks" (abaikan Bagian 0) dan docs/DESAIN.md, lalu kerjakan Tahap S0.`

Codex berhenti di akhir setiap (sub-)tahap dan menulis laporan. Baca laporannya, jawab pertanyaannya, lalu balas `lanjut S1a`, `lanjut S1b`, dan seterusnya. Satu chat per (sub-)tahap. Jalankan `/review` sebelum commit tiap tahap.

### 0.4 Keputusan bawaan

| # | Hal | Bawaan |
|---|---|---|
| 1 | Nama produk | Satu Kampus, disimpan di `src/config/brand.ts`. |
| 2 | Kampus | Universitas Gadjah Mada, nama dan angka publik, atas arahan pimpinan. Tanpa logo resmi UGM. Label "Prototipe riset — bukan sistem resmi UGM" di setiap layar. |
| 3 | Stack | Next.js 16.4 + React 19.3 + TypeScript + Tailwind 4 + shadcn/ui + SQLite (Drizzle + better-sqlite3) + Claude API. |
| 4 | Model AI | `claude-opus-5-5`, bisa diganti lewat env. |
| 5 | Data | Hanya agregat (per prodi/unit/bulan). Konektor Dummy dan Csv aktif; kerangka Rest dan SqlReadOnly hanya diuji dengan server tiruan lokal. |
| 6 | Cakupan demo pertama | P0: UKT Rp0 + paket opsi, katalog sumber eksternal, Operasional, ringkasan pimpinan. |

## 1 · Konteks

Kamu membangun Satu Kampus dari nol di folder ini. Folder ini hanya berisi `docs/PROMPT.md`, `docs/DESAIN.md`, dan `docs/riset/tarif-ukt-pasca-profesi-2025.json`. **Baca `docs/DESAIN.md` utuh sebelum S0**: dokumen itu sumber kebenaran untuk maksud produk. Kalau prompt ini dan DESAIN.md bertentangan, ikuti prompt ini dan catat pertentangannya di laporan.

Satu Kampus adalah aplikasi web yang:
1. menarik data agregat dari sistem kampus lewat konektor yang bisa ditukar;
2. menyimpannya sebagai snapshot berjejak sumber;
3. menghitung skenario kebijakan dengan mesin hitung murni yang teruji;
4. menyajikan **beberapa opsi berdampingan** beserta konsekuensi, risiko, dan sumber angkanya. Pimpinan yang memilih.

Pertanyaan yang harus bisa dijawab dalam satu rapat: berapa celah UKT Rp0, dari mana menutupnya (beberapa paket opsi), dan tahun mana yang ditutup surplus atau defisit.

## 2 · Tujuan, pengguna, dan ukuran berhasil

Pengguna: Rektor dan Wakil Rektor (terutama bidang keuangan), Direktur Keuangan beserta analisnya, Dekan (hanya fakultasnya), dan Admin data.

Berhasil bila:
- Satu skenario jalur UKT Rp0 bisa disusun, diuji tekanan, dibandingkan dengan dua paket lain, disimpan, dan dicetak untuk rapat dalam ≤ 15 menit oleh orang yang baru pertama membuka `/demo`.
- Konektor Dummy bisa ditukar dengan konektor Csv tanpa mengubah satu baris pun di `src/app` atau `src/fitur` (dibuktikan dengan tes).
- Setiap angka di layar punya label (Resmi/Estimasi/Simulasi/Asumsi) dan tautan "Cara angka ini dihitung".
- Gerbang §14 yang relevan lulus.

Anti-tujuan. Kalau salah satu terjadi, pekerjaan dianggap gagal walaupun "jalan":
- angka dummy terlihat seperti data resmi UGM, atau angka resmi tanpa sumber;
- dasbor menyodorkan satu jawaban sebagai "rekomendasi sistem" alih-alih beberapa opsi yang bisa dibandingkan;
- ada peringkat orang (dosen, pegawai, mahasiswa), termasuk yang terselubung; penelusuran berhenti di tingkat prodi/unit;
- AI menyebut angka yang tidak berasal dari hasil fungsi hitung;
- tuas yang tidak pasti ditampilkan seolah pasti;
- kesimpulan "UKT Rp0 tercapai" ditampilkan tanpa tahun-tahun defisitnya;
- pokok dana abadi dipakai untuk menutup celah;
- memakai logo atau identitas visual resmi UGM;
- aplikasi mencoba menyambung ke server UGM sungguhan.

## 3 · Peran dan standar kerja

Kamu memegang tiga peran: analis keuangan pendidikan tinggi setara Big Four (setiap angka harus bisa dipertanggungjawabkan di rapat MWA), product designer (alur per peran), dan lead engineer (membangun, menguji, mengamankan).

Standar bukti dan cara kerja sama dengan Mutu Kelas:
- Klaim "selesai" disertai bukti: keluaran perintah, angka terukur, screenshot, atau langkah reproduksi. Gerbang yang tidak bisa dijalankan ditulis "belum diukur" beserta alasannya.
- `docs/PLAN.md` adalah dokumen hidup (Purpose, Progress bertanggal, Surprises & Discoveries, Decision Log, Outcomes & Retrospective).
- Jangan bertanya di tengah (sub-)tahap. Berhenti hanya di akhir (sub-)tahap atau saat menyentuh §17.
- Jangan menebak API pustaka. Setelah S1a, baca dokumentasi Next.js di `node_modules/next/dist/docs`. Untuk Claude API, baca README `@anthropic-ai/sdk` yang terpasang dan dokumentasi resmi.
- **TDD untuk mesin hitung:** tes ditulis dan dijalankan sampai gagal sebelum implementasi. Mesin hitung adalah inti produk; kesalahan rupiah di sini memalukan di depan pimpinan.
- Di akhir (sub-)tahap, review diff-mu sendiri seolah reviewer lain.

## 4 · Keputusan yang sudah diambil (jangan dibahas ulang)

1. Nama "Satu Kampus" di `src/config/brand.ts` (nama, tagline, warna aksen netral; bukan warna resmi UGM).
2. Stack dipatok persis di package.json, sama dengan Mutu Kelas:
   - Node 24.22.x LTS; Next.js ≥ 16.4.5 (App Router, Turbopack; fallback `--webpack` bila bermasalah di Windows); React 19.3; TypeScript bawaan create-next-app (patok 6.0.3 bila 7.x merusak plugin editor);
   - Tailwind 4.3, shadcn CLI 4.x; Drizzle ORM 0.45 + drizzle-kit 0.31 + better-sqlite3 13.2; Zod 4.6, Vitest 5, Biome 2.6.
3. Pustaka fitur: `@anthropic-ai/sdk`, `d3-scale`, `d3-shape`, `pdf-lib` (ekspor PDF rapat), `papaparse` (konektor Csv).
   Pendukung yang disetujui: cross-env, rimraf, tsx, @playwright/test, @axe-core/playwright, @types/better-sqlite3, @types/papaparse.
   Tanpa pustaka UI lain di luar shadcn/ui, dan tanpa pustaka grafik besar.
4. Bahasa Indonesia penuh. Format angka `id-ID` (Rp1.234,5 M). Satuan internal selalu **rupiah utuh (integer, `number` aman sampai 9×10¹⁵)**; konversi ke "M"/"T" hanya di lapisan tampilan.
5. Satu Kampus **hanya membaca** sistem sumber dan **hanya menarik agregat**. Tidak ada tabel atau tipe yang menyimpan baris per orang.
6. Posisi produk: pemberi banyak pilihan. Setiap layar keputusan menampilkan ≥ 2 opsi berdampingan.
7. Dana abadi: pokok tidak pernah ditarik; imbal hasil selalu tuas terakhir di urutan air terjun dan posisinya terkunci.
8. Kedua mode peluncuran UKT Rp0 ("semua angkatan sekaligus" dan "mulai angkatan baru saja") selalu dihitung dan ditampilkan berdampingan, tanpa bawaan tunggal.

## 5 · Lingkungan kerja

- Folder proyek `E:\satu-kampus`. Jangan membaca atau menulis di luar folder ini (kecuali cache npm dan berkas sementara npm/Node).
- Shell PowerShell 5.1: tidak ada `&&`; pakai `;` atau `if ($?) { … }`. Variabel lingkungan lewat `$env:NAMA='nilai'`. Kalau npm/npx gagal karena execution policy, pakai `npm.cmd`/`npx.cmd` dan laporkan.
- Script npm lintas platform (rimraf, cross-env, skrip Node).
- Jaringan: npm install, npx, dan pencarian web meminta izin. Kelompokkan pemasangan paket. Build dan tes tidak boleh butuh jaringan.
- Playwright hanya Chromium di dalam proyek: `"pw:install": "cross-env PLAYWRIGHT_BROWSERS_PATH=0 playwright install chromium"`; `PLAYWRIGHT_BROWSERS_PATH=0` juga di `test:e2e`.
- Server: dev port 3000; tes dengan `next build` lalu `next start -p 3100`. Jangan pakai `-H 0.0.0.0`.
- Git: commit kecil berbahasa Indonesia. Jangan push.
- Rahasia: `.env.local` tidak pernah di-commit; sediakan `.env.example` tanpa nilai.
- `.gitattributes`: `* text=auto eol=lf`, plus `*.pdf binary`, `*.png binary`, `*.webp binary`, `*.db binary`.
- `.gitignore`: `data/`, `.env.local`, `test-results/`, `playwright-report/`, `ms-playwright/`.
- `.nvmrc` dan `engines` (Node 24).

## 6 · Data, angka resmi, dan kalibrasi dummy

### 6.1 Angka resmi (label "Resmi")

Simpan sebagai konstanta bertipe di `src/data/resmi.ts`, masing-masing dengan `sumber` (judul, URL, tanggal akses 2026-11-26). Nilai dalam rupiah utuh.

| Kunci | Nilai | Sumber |
|---|---|---|
| `mahasiswaAktif2025` | ±65.000 (dibulatkan; tampilkan "±65 ribu") | data.ugm.ac.id (TA 2025/2026) |
| `mahasiswa2023` | 60.852 | Laporan Rektor UGM 2024 |
| `proporsiJenjangLama` | SV 4.542; S1 28.119; S2 8.798; S3 1.856; Profesi 1.835; Spesialis 1.113 (total 46.263) | pemilihanmwa.ugm.ac.id/tentang-ugm-2 |
| `mahasiswaBaru2025` | 10.629 (S1 8.728; vokasi 1.901) | ugm.ac.id, berita PIONIR 2025 |
| `kuotaIupPerTahun` | 1.010–1.154 di 26–31 prodi | ugm.ac.id, berita kuota IUP |
| `pendapatan2024` | SPP+UKT 1.096.612.658.187; layanan pendidikan lain 285.952.083.750; hibah 244.123.982.485; BPPTNBH 196.475.234.238; kontrak & kerja sama 905.823.894.461; RS & klinik 336.083.508.180; lainnya 237.469.871.811; entitas anak 160.672.735.965; total tanpa pembatasan 3.463.213.969.077 | Laporan Keuangan Konsolidasian UGM 2024 (audited), ppid.ugm.ac.id |
| `beban2024` | barang & jasa 1.520.055.485.765; personil 1.298.022.533.125; perjalanan 170.448.509.553; pemeliharaan 84.947.127.283; entitas anak 156.091.991.547; total 3.229.565.647.273 | idem |
| `surplus` | 2024: 233.648.321.804; 2023: 31.885.053.679 | idem |
| `apbnTerikat2024` | 467.800.711.325 (gaji PNS; pendapatan = beban) | idem |
| `danaAbadi` | 2024: 431.543.211.434; 2023: 382.215.672.284 | idem, catatan 16 |
| `cadanganAwal` | kas 484.426.636.681 + investasi jangka pendek 199.161.619.865 (31 Des 2024) | idem, posisi keuangan konsolidasian |
| `hibahPemerintah2024` | 173.464.667.319 | idem, catatan 26 |
| `tarifPasca2025` | 861 baris tarif S2/S3/profesi/spesialis | `docs/riset/tarif-ukt-pasca-profesi-2025.json`, dari SK Rektor 666/UN1.P/KPT/HUKOR/2025 |

Di S0, buka kembali setiap URL sumber dengan pencarian web dan pastikan angkanya cocok. Angka yang tidak bisa dicocokkan diberi label "Estimasi" dan dilaporkan.

### 6.2 Kalibrasi dummy (label "Simulasi")

Pembangkit di `src/data/seed/` mengisi `data/satu-kampus.db`. Aturan:
- **Deterministik.** PRNG berbenih, tanpa `Date.now()`, `Math.random()`, atau `crypto.randomUUID()`. Diuji dengan SHA-256 atas dump kanonik (setiap tabel diurutkan menurut kunci primer, JSON berkunci terurut).
- **Struktur:** 18 fakultas + 2 sekolah (nama fakultas UGM yang publik); prodi S1 secukupnya per fakultas (total ±80 prodi S1 reguler, ±31 prodi IUP); jenjang SV, S1, S2, S3, Profesi, Spesialis.
- **Mahasiswa agregat:** jumlah per prodi × jenjang × jalur (SNBP/SNBT/Mandiri/IUP; untuk pasca: Reguler/Kerja Sama/Internasional/Eksekutif) × kelompok UKT (1–6, hanya S1 dan SV reguler) × angkatan (2022–2025). Total ≈ 65.000 dengan proporsi jenjang dari `proporsiJenjangLama` ±2 poin persen. IUP aktif 4.000–4.600.
- **Kelompok UKT S1:** kelompok 1–2 = Rp0; kelompok 3/4/5 = 25%/50%/75% dari tarif kelompok 6; kelompok 6 per prodi Rp7.500.000–24.700.000 per semester (prodi kesehatan dan teknik di atas, sosial-humaniora di bawah). Porsi kelompok 1–2 per prodi 10–25%, kelompok 3–5 gabungan 25–40%. Jalur Mandiri membayar IPI sekali (parameter per prodi, Rp0–Rp100.000.000) dan tarif UKT Mandiri ≈ 1,4× SNBP/SNBT pada kelompok yang sama.
- **Porsi KIP Kuliah:** 8–15% mahasiswa S1 reguler per prodi, seluruhnya di kelompok 1–2 menurut data; UKT mereka dibayar pemerintah sebesar tarif kelompok 3 prodi itu.
- **Tarif non-S1:** dipetakan langsung dari `tarifPasca2025` (prodi dan jalur yang cocok); IUP S1 Rp20.000.000–50.000.000 per semester per fakultas.
- **Keuangan bulanan:** pendapatan per sumber dan belanja per kategori per unit (fakultas, sekolah, direktorat, entitas anak, RS) per bulan 2023–2025.
- **Target kalibrasi (diuji):**
  - total SPP+UKT seluruh jenjang 2024 hasil hitung dari data mahasiswa × tarif = `pendapatan2024.sppUkt` ±3%;
  - pendapatan UKT S1 reguler per tahun berada di Rp300.000.000.000–400.000.000.000;
  - jumlah pendapatan dan beban per kategori 2024 hasil agregasi bulanan = `pendapatan2024`/`beban2024` ±1%;
  - surplus 2024 dummy = `surplus.2024` ±1%.

## 7 · Modul

Prioritas: **P0** wajib di demo pertama dan harus dalam; **P1** berfungsi dan rapi; **P2** cukup satu layar berdata. Kalau waktu menekan, potong P2, jangan tipiskan P0.

### 7.1 P0 · UKT Rp0 (simulator)

**Basis:** pendapatan UKT S1 reguler per tahun = Σ ((jumlah − jumlahKip) × uktPerSemester + jumlahKip × uktKipPerSemester) × 2 semester, untuk semua prodi, jalur SNBP/SNBT/Mandiri, kelompok 1–6. Dengan begitu UKT yang dibayar pemerintah lewat KIP Kuliah ikut masuk celah. Ini **celah** bila UKT menjadi Rp0. IUP tidak termasuk.

**Kebijakan (dipilih di skenario):**
- urutan pembebasan per kelompok (bawaan 3 → 4 → 5 → 6) dan tahun mulai tiap langkah, horizon 2027–2031 (bisa diperpanjang sampai 2035);
- mode peluncuran: **selalu dihitung keduanya** (`semuaAngkatan`, `angkatanBaru`) dan ditampilkan berdampingan;
- sakelar `hapusIpi` (bawaan tidak).

**Tuas sumber dana** (setiap tuas punya `nilaiBawaan`, `rentang`, `kepastian: 'tinggi'|'sedang'|'rendah'`, `sumber`):
1. efisiensi belanja (dari modul Operasional, §7.3);
2. overhead kontrak & kerja sama (% pendapatan kontrak; bawaan 10%, rentang 0–15%);
3. margin unit usaha (entitas anak, RS & klinik);
4. penyesuaian tarif IUP, S2/S3 internasional, eksekutif (%; bawaan 5%); S2/S3 reguler tidak bisa dipilih kecuali sakelar "buka dengan peringatan" (UKT-nya sudah di bawah BKT);
5. sumbangan/kampanye alumni dan industri khusus UKT (Rp per tahun + pertumbuhan; kepastian rendah; catat bahwa sumbangan perorangan 2024 hanya Rp1.285.067.791);
6. sumber eksternal dari katalog §7.2 (porsi realistis rendah–tinggi);
7. porsi surplus baseline;
8. **imbal hasil dana abadi — selalu terakhir, posisi terkunci**; pokok tidak pernah dipakai.

Pimpinan boleh mengubah urutan tuas 1–7.

**Urutan hitung per tahun** (mencegah hitung ganda dan lingkaran):
1. proyeksi baseline tanpa kebijakan dari asumsi (§7.1 Asumsi) → `surplusBaseline`;
2. `celah` tahun itu dari kebijakan dan mode peluncuran;
3. tuas 1–6 diterapkan berurutan, masing-masing sebesar `min(sisaCelah, kontribusiTuas)`; kontribusi yang tidak terpakai dicatat sebagai `kelebihan`, bukan ditambahkan ke surplus;
4. tuas 7 diambil dari `surplusBaseline` (bukan dari hasil efisiensi langkah 3), dibatasi `max(0, surplusBaseline)`;
5. tuas 8 imbal hasil dana abadi, dibatasi imbal hasil tahun itu;
6. `surplusAkhir = surplusBaseline − celah + Σ kontribusi tuas 1–6 + imbal hasil yang dipakai`. (Tuas 7 tidak menambah uang; tuas 7 hanya menyatakan bagian surplus baseline yang dialokasikan, sehingga `sisaCelah` berkurang tanpa menambah `surplusAkhir`.)
7. `cadangan[t] = cadangan[t−1] + surplusAkhir[t]`, mulai dari `cadanganAwal`. Cadangan negatif tetap dihitung (tidak dipotong ke nol) dan ditandai.
8. `danaAbadi[t] = danaAbadi[t−1] + setoranTambahan[t] + imbalHasil[t] − imbalHasilDipakai[t]`.

**Asumsi** (panel tersendiri, label "Asumsi", nilai bawaan dari tren 2023→2024 dibatasi wajar): pertumbuhan mahasiswa per jenjang, kenaikan tarif, inflasi biaya per kategori, pertumbuhan pendapatan kontrak, bantuan pemerintah, imbal hasil dana abadi (bawaan 5%), porsi KIP. Semua nominal.

**Efek lanjutan** (bawaan nonaktif, peringatan saat diaktifkan): kenaikan peminat jalur Mandiri; elastisitas harga untuk tuas tarif.

**Paket opsi kebijakan** (siap banding, `src/fitur/ukt/paket.ts`): "Efisiensi dulu", "Kemitraan dan riset", "Filantropi dan sumber eksternal", "Bertahap hati-hati", "Cepat penuh". Setiap paket: tahun UKT Rp0 penuh tercapai (per mode peluncuran), daftar tahun defisit, cadangan terendah dan tahunnya, skor kepastian sumber (rata-rata berbobot rupiah dari kepastian tuas). Tanpa label "terbaik" atau "direkomendasikan".

**Uji tekanan** (siap pakai): surplus jatuh seperti 2023; pendapatan kontrak −20%; imbal hasil dana abadi 2%; bantuan pemerintah −15%; sumbangan hanya 25% dari target. Keluaran: tahun defisit pertama dan cadangan tambahan yang dibutuhkan agar cadangan tidak negatif.

**Layar:**
- ringkasan celah (tahunan dan per fakultas/prodi, bisa ditelusuri sampai prodi);
- penyusun skenario: kebijakan + tuas (geser) + asumsi, hasil langsung dihitung ulang;
- grafik air terjun per tahun (celah → tuas berurutan → sisa/defisit);
- tabel per tahun: celah, kontribusi tiap tuas, surplus/defisit, cadangan, dana abadi, % mahasiswa S1 reguler Rp0 (dua kolom mode peluncuran);
- banding 2–3 skenario/paket berdampingan;
- simpan skenario bernama; ekspor PDF A4 untuk rapat (ringkasan 1 halaman + tabel + asumsi + sumber).

### 7.2 P0 · Katalog sumber dana eksternal

Disimpan di `src/data/katalog-eksternal.json` (skema Zod `EntriKatalog`, §11.4), dikurasi di S4 dari **sumber publik resmi** lewat pencarian web (dengan izin jaringan). Kategori minimal: pemerintah pusat (KIP Kuliah, Dana Abadi Perguruan Tinggi/LPDP, program hibah dan dana padanan kementerian), pemerintah daerah (mulai dari DIY), CSR/TJSL BUMN dan swasta (dari laporan tahunan/keberlanjutan publik), zakat dan wakaf pendidikan (BAZNAS/LAZ), alumni, donor internasional. Minimal 15 entri.

Aturan:
- setiap entri wajib punya URL sumber dan tanggal; tanpa sumber = tidak masuk;
- porsi untuk UGM selalu rentang `{rendah, tinggi}` berlabel Estimasi, dengan alasan satu kalimat;
- entri yang **sudah mengalir** ke UGM (mis. KIP Kuliah, hibah pemerintah 2024) diberi `status: 'sudah-mengalir'` dan tidak bisa dipilih sebagai tuas tambahan (mencegah hitung ganda);
- katalog bisa diperbarui lewat konektor "Data Publik" (impor JSON/CSV hasil kurasi); tanpa scraping otomatis.

Layar: daftar yang bisa disaring (kategori, bentuk dana, kepastian), detail per entri, tombol "Jadikan tuas" ke skenario aktif.

### 7.3 P0 · Operasional dan Efisiensi

- belanja per kategori (personil, barang & jasa, perjalanan, pemeliharaan) per unit per bulan, tren, realisasi vs anggaran;
- biaya per mahasiswa per prodi dibanding UKT rata-rata dan BKT (prodi paling disubsidi terlihat; tanpa nama orang);
- utilitas dan pemeliharaan gedung;
- kinerja unit usaha: entitas anak, RS & klinik, jasa laboratorium (pendapatan, beban, laba/rugi);
- arus kas dan proyeksi surplus akhir tahun;
- penyusun efisiensi: pilih kategori × unit × persen penghematan → kirim sebagai tuas 1 ke skenario UKT (bawaan contoh: barang & jasa 5%, perjalanan 20%).

### 7.4 P0 · Ringkasan pimpinan (`/demo/ringkasan`)

4–6 kartu angka: celah UKT Rp0 per tahun, proyeksi surplus/defisit tahun berjalan, cadangan, dana abadi vs target, overhead kerja sama, biaya per mahasiswa. Setiap kartu bisa ditelusuri dan punya "Cara angka ini dihitung". Di bawahnya: tiga paket opsi teratas berdasarkan **urutan yang dipilih pengguna** (tahun tercapai / defisit terkecil / kepastian tertinggi), bukan satu rekomendasi.

### 7.5 P1 · Riset dan kerja sama; Mahasiswa dan masa studi
- pendapatan kontrak per fakultas dan jenis mitra, overhead terkumpul vs potensi;
- per prodi: aktif per jenjang/jalur, retensi, lulus tepat waktu, mahasiswa melewati masa studi normal, biaya semester tambahan.

### 7.6 P2 · Mutu pembelajaran; Ruang dan aset; SDM akademik
Satu layar berdata masing-masing: keterlaksanaan perkuliahan dan kesiapan bukti AMI per prodi; jam-ruang menganggur; rasio dosen:mahasiswa per prodi. Tanpa data per orang.

## 8 · Konektor

- `src/lib/konektor/tipe.ts` mendefinisikan antarmuka (§11.1). Setiap metode mengembalikan agregat ber-Zod.
- Implementasi:
  - `dummy/` membaca hasil seed (bawaan);
  - `csv/` membaca berkas di `data/impor/` dengan pemetaan kolom; baris rusak dilaporkan, tidak dibuang diam-diam; satuan harus dinyatakan (rupiah atau ribu/juta) dan dikonversi ke rupiah utuh;
  - `rest/` kerangka: `BASE_URL`, `API_KEY` dari env, pemetaan field, batas waktu, coba ulang; diuji hanya terhadap server tiruan lokal (`scripts/server-tiruan.ts`);
  - `sql-readonly/` kerangka: koneksi baca-saja (mis. ke replika); diuji terhadap SQLite tiruan.
- Pemilihan konektor per domain lewat env (`KONEKTOR_KEUANGAN=dummy|csv|rest|sql`). Tidak ada kode di `src/app` atau `src/fitur` yang tahu konektor mana yang aktif.
- Setiap tarikan disimpan sebagai `snapshot` (id, domain, konektor, waktuTarik, label, hash isi). Halaman `/demo/sumber-data` menampilkan status setiap konektor dan waktu tarik terakhir.
- Skenario menyimpan id snapshot yang dipakai. Bila ada snapshot lebih baru, skenario menampilkan "Data sudah diperbarui sejak skenario ini disimpan" dengan tombol hitung ulang; hasil lama tetap bisa dilihat.

## 9 · Peran dan akses

Peran: `pimpinan`, `wr-keuangan`, `analis-keuangan`, `dekan` (terikat satu fakultas), `admin-data`.
- `/demo` punya pengganti peran yang terlihat jelas.
- Semua pembacaan data diperiksa di server per peran: Dekan hanya melihat fakultasnya, termasuk lewat URL dan Server Action langsung (diuji).
- Hanya `admin-data` yang melihat konfigurasi konektor (tanpa nilai rahasia).
- Produksi: SSO UGM ID (tidak dibangun; titik sambungnya disiapkan di `src/lib/auth`).

## 10 · Tampilan dan bahasa

- Formal, tenang, padat data; mirip laporan konsultan, bukan aplikasi konsumen. Font sistem (tanpa `next/font/google`).
- Pita tetap di atas setiap halaman: "Prototipe riset — bukan sistem resmi UGM".
- Setiap angka memakai komponen `<Angka>` yang menampilkan nilai, lencana label (Resmi/Estimasi/Simulasi/Asumsi), dan popover "Cara angka ini dihitung" (rumus, input, sumber, snapshot).
- Warna: defisit dan cadangan negatif memakai satu warna peringatan; tidak ada merah per orang/unit sebagai "nilai buruk".
- Desktop-first (1440 px) dan proyektor (1280×720). Cetak A4 rapi.
- Kata yang dilarang di UI: "rekomendasi sistem", "terbaik", "peringkat" untuk orang/unit, "data resmi" pada angka Simulasi.

## 11 · Rancangan teknis

Struktur: `src/app` (rute), `src/fitur/{ukt,katalog,operasional,ringkasan,riset,mahasiswa}`, `src/lib/{db,konektor,simulator,ai,auth,format}`, `src/data` (resmi, seed, katalog), `src/komponen`, `scripts/`, `drizzle/`, `evals/`.

### 11.1 Antarmuka konektor (`src/lib/konektor/tipe.ts`)

```ts
type Label = 'Resmi' | 'Estimasi' | 'Simulasi' | 'Asumsi';
interface Sumber { judul: string; url?: string; tanggal: string }

interface BarisMahasiswa {
  unitId: string; prodiId: string; jenjang: 'SV'|'S1'|'S2'|'S3'|'Profesi'|'Spesialis';
  jalur: string; kelompokUkt: 1|2|3|4|5|6|null; angkatan: number;
  jumlah: number; jumlahKip: number;
}
interface BarisTarif {
  prodiId: string; jenjang: BarisMahasiswa['jenjang']; jalur: string;
  kelompokUkt: 1|2|3|4|5|6|null; uktPerSemester: number; ipi: number; bkt: number | null;
  uktKipPerSemester: number | null;  // yang dibayar pemerintah per mahasiswa KIP (S1 reguler)
}
interface BarisKeuangan {
  unitId: string; tahun: number; bulan: number;
  jenis: 'pendapatan' | 'beban'; kategori: string; jumlah: number; anggaran: number | null;
}

interface AkademikConnector {
  mahasiswa(tahunAkademik: string): Promise<BarisMahasiswa[]>;
  tarif(tahunAkademik: string): Promise<BarisTarif[]>;
  unit(): Promise<{ id: string; nama: string; jenis: 'fakultas'|'sekolah'|'direktorat'|'entitas-anak'|'rs'; induk?: string }[]>;
}
interface KeuanganConnector {
  keuangan(dariTahun: number, sampaiTahun: number): Promise<BarisKeuangan[]>;
  posisi(tanggal: string): Promise<{ kas: number; investasiJangkaPendek: number; danaAbadi: number }>;
}
interface DataPublikConnector { katalog(): Promise<EntriKatalog[]> }
```

Antarmuka P1/P2 (`RisetConnector`, `AsetConnector`, `SdmConnector`) mengikuti pola yang sama.

### 11.2 Mesin hitung (`src/lib/simulator/`)

Fungsi murni, tanpa I/O, tanpa `Date`:

```ts
interface Skenario {
  id: string; nama: string;
  urutanKelompok: (3|4|5|6)[]; tahunMulai: Record<3|4|5|6, number>;
  hapusIpi: boolean; horizon: { dari: number; sampai: number };
  tuas: TuasDipilih[];               // urutan = prioritas; dana abadi dipaksa terakhir
  asumsi: Asumsi; efekLanjutan: { mandiri: boolean; elastisitas: boolean };
  snapshotIds: string[];
}
type ModePeluncuran = 'semuaAngkatan' | 'angkatanBaru';

hitungCelah(data: DataBasis, skenario: Skenario, mode: ModePeluncuran, tahun: number): RincianCelah
hitungSkenario(data: DataBasis, skenario: Skenario): HasilSkenario   // berisi hasil kedua mode
ujiTekanan(data: DataBasis, skenario: Skenario, tekanan: Tekanan): HasilUjiTekanan
ringkasPaket(hasil: HasilSkenario): RingkasanPaket
```

- `HasilSkenario.perMode[mode].perTahun[]` berisi: `tahun, celah, kontribusi: {tuasId, nilai, kelebihan}[], surplusBaseline, surplusAkhir, cadangan, danaAbadi, imbalHasilDipakai, persenRp0`.
- Setiap nilai keluaran dibungkus `AngkaTerjejak { nilai: number; label: Label; jejak: { rumus: string; input: Record<string, number>; sumber: Sumber[] } }`.
- Pembulatan hanya di tampilan. Penjumlahan dalam rupiah utuh.

### 11.3 Database

SQLite `data/satu-kampus.db`, aturan koneksi seperti Mutu Kelas (satu koneksi lazy di `globalThis`, WAL, `busy_timeout = 5000`, `foreign_keys = ON`, hanya `src/lib/db` yang membuka DB dengan `import 'server-only'`, migrasi hanya lewat `drizzle-kit generate` + migrator runtime).
Tabel: `unit`, `prodi`, `snapshot`, `mahasiswa_agregat`, `tarif`, `keuangan_bulanan`, `posisi_keuangan`, `katalog_eksternal`, `skenario`, `audit`, `pemakaian_ai`. Setiap tabel data menyimpan `snapshot_id`.

### 11.4 Skema katalog

```ts
interface EntriKatalog {
  id: string; nama: string; pengelola: string;
  kategori: 'pusat'|'daerah'|'csr'|'zakat-wakaf'|'alumni'|'internasional';
  bentuk: 'hibah'|'beasiswa-ukt'|'dana-padanan'|'wakaf'|'zakat'|'csr'|'pinjaman-lunak';
  besaranPublik: { nilai: number; tahun: number; keterangan: string } | null;
  syaratUtama: string[]; cocokUntukUkt: 'langsung'|'tidak-langsung';
  porsiUgmPerTahun: { rendah: number; tinggi: number; alasan: string };
  kepastian: 'tinggi'|'sedang'|'rendah';
  status: 'potensi-baru' | 'sudah-mengalir';
  sumber: Sumber[];
}
```

## 12 · AI: Claude API

- `@anthropic-ai/sdk`, klien sekali di server, kunci hanya di server. Model `claude-opus-5-5` (env `AI_MODEL`), ID persis tanpa akhiran tanggal.
- Kemampuan (`src/lib/ai/`), masing-masing punya implementasi Simulasi (deterministik, tanpa kunci) dan Live:
  - `memoRapat(hasil: HasilSkenario[], konteks)`: draf memo kebijakan 1–2 halaman yang **memaparkan setiap opsi beserta untung-rugi dan risikonya**, tanpa menyebut satu opsi "terbaik";
  - `tanyaData(pertanyaan: string)`: tanya-jawab bahasa alami. Model hanya boleh memperoleh angka lewat **tool use** yang memanggil fungsi hitung/kueri sistem (`hitungSkenario`, `ambilKeuangan`, `ambilCelah`, `cariKatalog`).
- **Penjaga angka:** setelah jawaban Live diterima, server mengekstrak semua angka di teks dan memastikan setiap angka ada di hasil tool tahun itu (setelah normalisasi format id-ID, toleransi pembulatan tampilan). Angka yang tidak cocok membuat jawaban ditolak dan diminta ulang sekali; bila gagal lagi, tampilkan hasil tool mentah dengan pesan "AI tidak dipakai untuk jawaban ini".
- Verifikasi di dokumentasi resmi sebelum menulis kode: thinking adaptif dan `output_config.effort` (memo: high; tanya data: medium), parameter yang ditolak (temperature/top_p/top_k, prefill), pemeriksaan `stop_reason` termasuk refusal, prompt caching untuk prompt sistem dan definisi tool, serta penanganan galat bertipe (429/5xx → coba ulang dengan jeda → jatuh ke Simulasi dengan lencana).
- Data yang dikirim ke AI hanya agregat; tidak ada data per orang (memang tidak ada di sistem).
- Catat token dan biaya per kemampuan per hari di `pemakaian_ai`; batas harian bisa diatur (bawaan rendah).
- Evaluasi (`evals/`, dijalankan sekali dengan izin pemilik): 20 pertanyaan tanya-data dengan jawaban angka yang diharapkan; lulus bila ≥ 90% benar dan 0 angka karangan lolos penjaga.

## 13 · Keamanan dan privasi

- Hanya agregat; tidak ada tabel atau tipe yang menyimpan baris per orang (dicek pemeriksa skema di tes).
- Kredensial konektor hanya di `.env.local`; tidak pernah di peramban, log, respons API, atau git (diuji dengan nilai kenari `RAHASIA_KENARI_123` di env tes).
- Akses diperiksa di server per peran dan per fakultas.
- Jejak audit: simpan/ubah/hapus skenario, ekspor PDF, perubahan konfigurasi konektor, impor CSV.
- Header: CSP dengan nonce (`script-src 'self' 'nonce-…' 'strict-dynamic'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`), `Referrer-Policy: no-referrer`. Server Actions memeriksa Origin.
- Konektor Rest/SQL di prototipe menolak host selain `localhost`/`127.0.0.1` kecuali env `IZINKAN_HOST_LUAR=1` (tidak pernah disetel agent).

## 14 · Mutu dan gerbang

Gerbang dijalankan sejauh fiturnya sudah ada; yang lain ditulis "belum relevan".

- Statis: `npm run check` = `tsc --noEmit` + `biome check` + `vitest run`.
- Build: `npm run build` lulus tanpa jaringan.
- Unit (Vitest), minimal:
  - seed deterministik (dump kanonik sama dua kali) dan semua target kalibrasi §6.2;
  - mesin hitung: tabel kasus urutan hitung §7.1 (langkah 1–8), dana abadi selalu terakhir walau urutan dikirim berbeda, pokok dana abadi tidak pernah turun karena pemakaian, tuas 7 tidak menambah `surplusAkhir`, kelebihan tuas tidak dihitung, cadangan negatif tetap dihitung, KIP termasuk celah, kedua mode peluncuran selalu ada, `hapusIpi` menambah celah sebesar IPI Mandiri tahun itu;
  - uji tekanan: kelima skenario menghasilkan tahun defisit pertama dan cadangan tambahan yang benar pada data contoh kecil yang dihitung tangan;
  - konektor: tes kontrak yang sama dijalankan untuk Dummy, Csv, dan Rest (ke server tiruan) dan menghasilkan `DataBasis` setara untuk data yang sama;
  - CSV: baris rusak dilaporkan, satuan juta dikonversi benar;
  - otorisasi per peran dan per fakultas;
  - penjaga angka AI (teks dengan angka karangan ditolak);
  - pemeriksa teks: setiap pemakaian angka di UI lewat `<Angka>` (lint/AST), dan tidak ada kata terlarang §10;
  - rahasia kenari tidak muncul di respons, log, atau HTML.
- E2E (Playwright, Chromium, `next start -p 3100`, 1440 px):
  - alur rapat: buka ringkasan → pilih paket → ubah tuas → uji tekanan → banding 3 paket → simpan → ekspor PDF;
  - penelusuran angka celah sampai prodi;
  - katalog: "Jadikan tuas" mengubah hasil skenario; entri "sudah-mengalir" tidak bisa dijadikan tuas;
  - Operasional → kirim efisiensi → skenario berubah;
  - Dekan tidak bisa membuka data fakultas lain lewat URL;
  - 0 error di konsol, 0 pelanggaran CSP.
- Aksesibilitas: @axe-core/playwright tanpa pelanggaran serius/kritis di layar utama; keyboard penuh; fokus terlihat.
- Kinerja: hitung ulang skenario setelah tuas digeser ≤ 150 ms di laptop pemilik (diukur di tes kinerja Vitest dengan data seed penuh).

### 14.1 Fokus tinjauan (kasus yang paling mungkin menggigit pengguna)

Setiap baris punya tes di tahap pemiliknya:
1. Tuas melebihi sisa celah → kelebihan ditampilkan terpisah, tidak menaikkan surplus (S2a).
2. Cadangan habis di tengah horizon → hitungan berlanjut dengan cadangan negatif bertanda, tidak dipotong ke nol dan tidak galat (S2a).
3. Impor CSV dengan satuan juta, pemisah ribuan titik, atau baris kosong → konversi benar atau baris dilaporkan, tidak ada angka ×1.000.000 yang lolos diam-diam (S1b).
4. Dekan membuka URL atau memanggil Server Action untuk fakultas lain → 403 dari server (S6).
5. Skenario lama dibuka setelah snapshot baru masuk → peringatan "data sudah diperbarui", hasil lama tetap terlihat, hitung ulang atas permintaan (S2b).

## 15 · Tahapan

Berhenti di akhir setiap (sub-)tahap, tulis laporan (§16), lalu tunggu "lanjut …".

| Tahap | Isi | Selesai bila |
|---|---|---|
| S0 · Orientasi (tanpa kode) | Cek `node -v` (24.x), git, npm. Baca DESAIN.md. Verifikasi setiap angka §6.1 ke sumbernya lewat pencarian web. Tulis `docs/PLAN.md`, `docs/SPEC.md` (layar per peran, model data, urutan hitung dengan contoh angka kecil yang dihitung tangan, daftar tuas dan paket, nada copy), `docs/ARCHITECTURE.md`, dan `docs/AGENTS.draft.md`. Jangan membuat berkas di akar folder. | Dokumen ada dan konsisten; selisih angka resmi dilaporkan; pertanyaan §17 diajukan |
| S1a · Kerangka | `create-next-app@16.4` (TypeScript, App Router, Tailwind, Biome, `src/`, alias `@/*`, npm, tanpa git, tanpa React Compiler, non-interaktif). Hapus `next/font/google`. AGENTS.md dari draf. Patok versi. Pasang dependensi §4 dalam satu atau dua perintah. shadcn init + komponen yang direncanakan. Vitest, Playwright, axe, `npm run check`, berkas repo §5, `brand.ts`, pita prototipe, komponen `<Angka>` (kerangka). | `npm run check` dan `npm run build` lulus tanpa jaringan |
| S1b · Data dan konektor | Skema Drizzle + migrasi, `src/data/resmi.ts`, seed deterministik dengan kalibrasi §6.2, antarmuka konektor, implementasi Dummy dan Csv, snapshot, halaman sumber data, server tiruan untuk Rest. Tes Fokus #3. | Dump kanonik identik dua kali; semua target kalibrasi lulus; tes kontrak konektor lulus untuk Dummy dan Csv |
| S2a · Mesin hitung (TDD) | `src/lib/simulator`: celah, air terjun tuas, kedua mode, cadangan, dana abadi, asumsi, efek lanjutan, uji tekanan, paket. Tes dulu, dari contoh hitung tangan di SPEC.md. Tes Fokus #1 dan #2. | Semua unit simulator lulus; tes kinerja ≤ 150 ms |
| S2b · Layar UKT | Ringkasan celah + penelusuran, penyusun skenario, grafik air terjun, tabel dua mode, paket opsi, uji tekanan, banding, simpan, ekspor PDF, peringatan snapshot (Fokus #5). | E2E alur rapat lulus; screenshot |
| S3 · Operasional dan ringkasan pimpinan | Modul §7.3 dan §7.4, kirim efisiensi ke skenario. | E2E Operasional → skenario lulus; angka 2024 di layar cocok dengan §6.1 (label Resmi) |
| S4 · Katalog sumber eksternal | Kurasi ≥ 15 entri dari sumber publik resmi (izin jaringan), validasi Zod, konektor Data Publik, layar katalog, "Jadikan tuas". | Semua entri punya URL dan tanggal; E2E katalog lulus; daftar sumber di laporan |
| S5 · AI | `memoRapat` dan `tanyaData` (Simulasi + Live dengan tool use), penjaga angka, pencatatan biaya, evaluasi (dengan izin pemilik). | Tes penjaga angka lulus; evaluasi tercatat atau "belum diukur" dengan alasan |
| S6 · Keamanan, peran, konektor sungguhan (kerangka) | Peran dan akses §9 (Fokus #4), audit, header, kerangka Rest dan SqlReadOnly dengan penjaga host, rahasia kenari, halaman `/sambung` (nonaktif) berisi panduan untuk unit TI: data apa yang diminta, format agregat, dan cara memberi akses baca. Tulis `docs/PANDUAN-SAMBUNG.md`. | Tes keamanan lulus; tinjauan keamanan mandiri (OWASP yang relevan) tertulis |
| S7 · Audit dan poles | a11y, kinerja, cetak; screenshot lengkap; `docs/NASKAH-DEMO.md` (alur 10 menit untuk pimpinan dan jawaban 8 keberatan: akurasi data dummy, keamanan akses data, beban unit TI, posisi "bukan rekomendasi", risiko sumbangan, dana abadi, KIP, biaya AI); `docs/LAPORAN-AKHIR.md`. | Semua gerbang §14 lulus |
| S8 · P1 dan P2 | Modul §7.5 dan §7.6. | Layar berdata, tes asap, a11y |

## 16 · Laporan per (sub-)tahap

File `docs/laporan/S<N>[a|b].md`, berbahasa Indonesia: yang selesai (dengan tautan screenshot), bukti gerbang (keluaran ringkas; "belum diukur"/"belum relevan" dengan alasan), angka (jumlah tes, waktu hitung, biaya AI), keputusan agent dan alasannya, yang belum selesai, risiko, pertanyaan untuk pemilik (masing-masing dengan usulan bawaan), dan rencana berikutnya.
Screenshot di `docs/shots/S<N>/` (WebP), nama `<rute>__<lebar>__<peran>.webp`, dengan `INDEX.md`.

## 17 · Wajib bertanya

Tanya sebelum melakukan hal-hal di bawah, lalu lanjutkan bagian lain sambil menunggu:
- menambah dependensi di luar §4 atau mengganti bagian stack;
- menjalankan evaluasi yang memanggil API, mengganti model AI, atau menaikkan batas biaya harian;
- angka resmi §6.1 ternyata tidak cocok dengan sumbernya;
- memakai logo, foto, atau identitas visual UGM;
- menyambung ke host selain localhost, deploy, membuat akun layanan pihak ketiga, menambah remote git, atau push;
- menyimpan data apa pun di luar komputer pemilik;
- menambah tabel, tipe, atau impor yang memuat data per orang;
- mengubah aturan dana abadi (§4 butir 7) atau menampilkan satu opsi sebagai rekomendasi;
- mengubah pengaturan Windows, firewall, atau Defender.

## 18 · Daftar periksa sebelum menyatakan (sub-)tahap selesai

- [ ] Gerbang §14 yang relevan lulus, atau tertulis "belum diukur"/"belum relevan" beserta alasannya.
- [ ] Setiap angka di UI lewat `<Angka>` dengan label dan "cara dihitung".
- [ ] Tidak ada angka Simulasi tanpa label, dan tidak ada angka Resmi tanpa sumber.
- [ ] Setiap layar keputusan menampilkan ≥ 2 opsi; tidak ada "rekomendasi sistem".
- [ ] Pokok dana abadi tidak pernah dipakai; imbal hasil selalu terakhir.
- [ ] Tidak ada data per orang, rahasia konektor, atau koneksi ke host luar.
- [ ] `.env.local` dan `data/` tidak ter-commit.
- [ ] `docs/PLAN.md` diperbarui, laporan ditulis, dan agent berhenti menunggu "lanjut …".

Mulai sekarang dengan Tahap S0.
