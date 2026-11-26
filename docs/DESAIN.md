# Desain Satu Kampus

Dokumen desain, 26 November 2026. Dasar: Prompt Mutu Kelas (`E:\satu kampus\Prompt Mutu Kelas.md`) yang dirombak. Dokumen ini menjadi bahan untuk menyusun "Prompt Satu Kampus" bagi Codex di VS Code.

Penanda: **[Pemilik]** = diputuskan pemilik proyek di percakapan. **[Usulan]** = keputusan perancang yang boleh dikoreksi. **[Pembangun]** = diserahkan ke agent pembangun.

## 1. Maksud dan alasan

Satu Kampus adalah **dasbor tata kelola untuk pimpinan Universitas Gadjah Mada**. Bentuknya ekstensi: lapisan baru yang tersambung ke sistem UGM yang sudah ada lewat API key atau akses server, mengolah datanya, dan membantu pimpinan mengambil keputusan kebijakan strategis. [Pemilik]

Pemilik proyek berperan sebagai peneliti UGM yang mendapat arahan pimpinan universitas. Hasil pertama adalah prototipe yang bisa didemokan ke pimpinan tanpa akses ke sistem UGM, dengan arsitektur yang siap disambungkan ke sistem sungguhan. [Pemilik]

**Posisi produk:** Satu Kampus adalah **pemberi banyak pilihan sebagai bahan pertimbangan**, bukan pemberi satu jawaban. Untuk setiap keputusan, dasbor menyajikan beberapa opsi berdampingan beserta konsekuensi, risiko, dan sumber angkanya. Pimpinan yang memilih. [Pemilik]

Fitur wajib: **mengolah data UKT untuk merancang kebijakan subsidi silang menuju UKT Rp0 bagi seluruh mahasiswa S1 reguler**. UKT Rp0 sudah menjadi target pimpinan; dasbor mencari jalannya dari semua sumber dana, bukan menilai apakah mungkin. [Pemilik]

## 2. Tujuan, non-tujuan, anti-tujuan

### Tujuan
1. Simulator jalan menuju UKT Rp0 S1 reguler, termasuk kelompok 6 dan jalur Mandiri. [Pemilik]
2. Pengolahan data operasional (belanja per kategori, per unit, per bulan) yang tersambung ke simulator. [Pemilik]
3. Modul pendukung keputusan lain (§5). [Usulan, atas mandat pemilik "silakan dikembangkan"]
4. Setiap angka bisa ditelusuri ke sumbernya dan punya keterangan "cara angka ini dihitung".
5. Bisa didemokan di laptop tanpa jaringan UGM dan tanpa kunci AI.

### Berhasil bila
- Pimpinan bisa menjawab tiga pertanyaan dari dasbor dalam satu rapat: berapa celahnya, dari mana menutupnya, dan apakah tahun itu ditutup surplus atau defisit.
- Satu skenario jalur UKT Rp0 bisa disusun, diuji tekanan, disimpan, dan dicetak untuk rapat dalam ≤ 15 menit.
- Konektor dummy bisa ditukar dengan konektor sungguhan tanpa mengubah kode dasbor (dibuktikan dengan konektor kedua, misalnya impor CSV/REST tiruan).

### Non-tujuan (versi pertama)
- Bukan pengganti laporan keuangan audited, SIAKAD, atau sistem keuangan.
- Tidak menulis data balik ke sistem UGM. Hanya membaca.
- Tidak mengelola data per individu mahasiswa atau pegawai.
- Fitur alat kerja dosen (second brain, pembuat soal, bantuan menilai) dan produk Mutu Kelas (presensi, tutor, penilaian) tidak dibangun di sini. Itu produk terpisah. [Usulan]
- SSO UGM ID, deploy ke server UGM, dan koneksi ke sistem sungguhan: arsitekturnya disiapkan, tidak diaktifkan.

### Anti-tujuan (gagal walau "jalan")
- Angka dummy terlihat seperti data resmi UGM, atau angka resmi tanpa sumber.
- Ada peringkat orang (dosen, pegawai, mahasiswa), terang-terangan maupun terselubung. Penelusuran berhenti di tingkat prodi/unit.
- AI mengarang angka. Semua angka di narasi AI berasal dari hasil hitung sistem.
- Simulator menyembunyikan risiko: tuas yang tidak pasti ditampilkan seolah pasti.
- Dasbor menyodorkan satu jawaban sebagai "rekomendasi sistem" alih-alih beberapa opsi yang bisa dibandingkan. [Pemilik]
- Memakai logo atau identitas visual resmi UGM tanpa izin.
- Kesimpulan "UKT Rp0 tercapai" ditampilkan tanpa menunjukkan tahun-tahun defisitnya.

## 3. Batasan

- Prototipe memakai nama UGM dan angka publik UGM atas arahan pimpinan universitas kepada pemilik proyek. [Pemilik] Setiap layar berlabel "Prototipe riset — bukan sistem resmi UGM", dan setiap angka bertanda **Resmi (sumber, tahun)**, **Estimasi**, atau **Simulasi**. [Usulan]
- Data publik yang tersedia hanya agregat; rincian per jenjang, jalur, dan kelompok UKT tidak publik. Dummy dikalibrasi ke angka publik (§6).
- Pemilik bekerja di Windows 11, VS Code, dengan Codex sebagai agent pembangun, mengikuti pola Prompt Mutu Kelas (tahapan, laporan per tahap, gerbang mutu, ExecPlan). [Pemilik, dari cara kerja yang ada]
- Data per individu tidak pernah ditarik dari sistem sumber. Konektor hanya meminta agregat. [Usulan]

## 4. Pendekatan

| | Pendekatan | Kelebihan | Kekurangan |
|---|---|---|---|
| **A (dipilih)** | Aplikasi web mandiri + lapisan konektor + penyimpanan analitik sendiri | Simulator, uji tekanan, dan "cara dihitung" bisa dibangun persis; bisa didemokan tanpa akses UGM; konektor bisa ditukar | Pekerjaan paling banyak; produksi butuh persetujuan unit TI atas akses data |
| B | Modul yang ditanam di portal UGM (mis. data.ugm.ac.id) | Login UGM ID, terasa milik sendiri | Bergantung pada teknologi dan izin internal yang belum diketahui; tak bisa didemokan di luar UGM |
| C | Alat BI (Metabase/Superset) + simulator kecil | Dasbor biasa paling cepat | Simulator dan narasi untuk rapat jadi tempelan; terasa laporan BI biasa |

Pemilik memilih **A**. A tetap bisa ditanam ke portal UGM belakangan. [Pemilik]

## 5. Modul

Urutan = prioritas.

### 5.1 Keuangan dan UKT Rp0 (P0, wajib) [Pemilik]

**Basis:** jumlah mahasiswa S1 reguler per prodi × jalur masuk (SNBP, SNBT, Mandiri) × kelompok UKT (1–6) × angkatan, dikalikan tarif UKT per prodi per kelompok per jalur. Hasilnya pendapatan UKT S1 reguler per semester dan per tahun = **celah** bila UKT menjadi Rp0.

**Cakupan target:** semua S1 reguler, termasuk kelompok 6 dan Mandiri. [Pemilik] IUP tidak termasuk (IUP justru salah satu sumber). [Usulan] **IPI** jalur Mandiri dipisah sebagai tuas tersendiri ("hapus IPI juga: ya/tidak"), bawaan tidak dihapus. [Usulan]

**Tuas sumber dana** (setiap tuas punya nilai bawaan, rentang, tingkat kepastian, dan sumber datanya):
- overhead dari kontrak dan kerja sama (% dari pendapatan kontrak);
- efisiensi belanja barang dan jasa (%), pengurangan perjalanan (%), dan tuas efisiensi lain dari modul Operasional (§5.2);
- porsi surplus operasional yang dialokasikan;
- sumbangan dan kampanye alumni/industri khusus UKT (Rp per tahun, dengan pertumbuhan);
- margin rumah sakit/klinik dan unit usaha;
- penyesuaian tarif IUP, S2/S3 internasional, dan kelas eksekutif (%). S2/S3 reguler tidak menjadi tuas bawaan karena UKT-nya sudah di bawah BKT; boleh dibuka dengan peringatan;
- sumber dana eksternal dari katalog §5.1b;
- bantuan pemerintah (BPPTNBH, KIP Kuliah) sebagai asumsi eksternal, bukan tuas yang dikendalikan UGM;
- **imbal hasil dana abadi sebagai opsi terakhir**: hanya imbal hasil yang boleh dipakai, pokok tidak pernah ditarik, dan imbal hasil baru dipakai setelah semua tuas lain dihitung. Setoran tambahan dan target saldo dana abadi tetap bisa diatur. [Pemilik]

**Urutan pemakaian tuas (air terjun):** celah ditutup berurutan menurut prioritas tuas. Urutan bawaan: efisiensi → overhead kerja sama → margin unit usaha → tarif IUP/internasional/eksekutif → sumbangan → sumber eksternal → porsi surplus → imbal hasil dana abadi (selalu terakhir dan tidak bisa dipindah). Pimpinan boleh mengubah urutan tuas lain. [Pemilik untuk posisi dana abadi; Usulan untuk urutan lain]

**Paket opsi kebijakan:** dasbor menyiapkan beberapa paket siap banding, misalnya "Efisiensi dulu", "Kemitraan dan riset", "Filantropi dan sumber eksternal", "Bertahap hati-hati", dan "Cepat penuh". Setiap paket menampilkan tahun UKT Rp0 penuh tercapai, tahun defisit, cadangan terendah, dan tingkat kepastian sumbernya. Pimpinan bisa mengubah paket mana pun menjadi skenario sendiri. [Usulan, atas posisi produk dari pemilik]

**Jalur bertahap:** pimpinan memilih urutan (mis. kelompok 3 → 4 → 5 → 6, atau per jalur) dan tahun mulai. Horizon 5 tahun (2027–2031), bisa diperpanjang. [Usulan]

**Keluaran per tahun:** celah, celah yang tertutup per tuas, surplus/defisit universitas setelah kebijakan, saldo dana abadi, dan persentase mahasiswa S1 reguler yang sudah Rp0. Tahun defisit diberi warna dan penjelasan.

**Aturan hitung simulator** [Usulan, hasil builder check]:
- Semua angka **nominal** rupiah. Asumsi dasar 2027–2031 (pertumbuhan mahasiswa, tarif, inflasi biaya, pendapatan kontrak, bantuan pemerintah) adalah parameter yang bisa disunting, berlabel "Asumsi", dengan nilai bawaan dari tren 2023→2024 dan ditampilkan di panel asumsi. Bila sistem keuangan punya proyeksi resmi, konektor menggantinya dan labelnya berubah.
- **Urutan hitung** (mencegah hitung ganda dan lingkaran): (1) proyeksi baseline tanpa kebijakan → surplus baseline; (2) celah UKT dari kebijakan; (3) tuas pendapatan baru (overhead, sumbangan, tarif IUP/internasional, margin unit usaha, imbal hasil dana abadi); (4) tuas efisiensi dari modul Operasional; (5) tuas "porsi surplus" diambil dari **surplus baseline langkah (1)**, tidak termasuk hasil efisiensi langkah (4); (6) surplus/defisit akhir = baseline − celah + (3) + (4), dan (5) hanya menunjukkan berapa bagian surplus baseline yang dipakai.
- **Cadangan:** saldo awal = kas dan setara kas + investasi jangka pendek per 31 Des 2024 (Laporan Keuangan 2024, konsolidasi: Rp484,4 M + Rp199,2 M), berlabel Resmi. Defisit mengurangi cadangan dan terbawa ke tahun berikutnya; surplus menambah cadangan. Tahun cadangan habis ditandai merah.
- **KIP Kuliah:** UKT yang selama ini dibayar pemerintah lewat KIP Kuliah ikut hilang saat UKT menjadi Rp0, sehingga dihitung dalam celah. Porsi mahasiswa KIP adalah parameter.
- **Efek lanjutan** (opsional, bawaan nonaktif, diberi peringatan bila diaktifkan): kenaikan peminat jalur Mandiri saat UKT Rp0, dan elastisitas harga untuk kenaikan tarif IUP/internasional/eksekutif.
- **Peluncuran per angkatan:** kedua opsi, "semua angkatan sekaligus" dan "mulai angkatan baru saja", selalu ditampilkan berdampingan di setiap skenario, tanpa bawaan tunggal. [Pemilik: posisi produk sebagai pemberi pilihan]
- **Dana abadi:** pokok tidak pernah ditarik; imbal hasil dipakai paling akhir (lihat air terjun). [Pemilik]

**Uji tekanan** (skenario siap pakai): surplus jatuh seperti 2023; pendapatan kontrak −20%; imbal hasil dana abadi rendah; bantuan pemerintah turun; sumbangan meleset dari target. Hasilnya: tahun pertama defisit dan cadangan yang dibutuhkan.

**Skenario:** disimpan dengan nama, dibandingkan berdampingan (2–3 skenario), dicetak/ekspor PDF untuk rapat, dengan ringkasan satu halaman.

### 5.1b Katalog sumber dana eksternal (P0) [Pemilik: fitur; Usulan: isinya]
Daftar opsi pendanaan dari luar UGM, disusun dari **data publik** dan dipakai sebagai tuas di simulator. Setiap entri memuat: nama program/sumber, pengelola, besaran publik terakhir (dengan sumber dan tanggal), bentuk dana (hibah, beasiswa yang membayar UKT, dana padanan, wakaf/zakat, CSR, pinjaman lunak), syarat utama, kecocokan untuk menutup UKT S1, perkiraan porsi yang realistis bagi UGM (rentang rendah–tinggi), dan tingkat kepastian.

Kategori awal yang dikumpulkan pembangun dari sumber publik resmi:
- pemerintah pusat: KIP Kuliah, Dana Abadi Perguruan Tinggi/LPDP, program hibah kementerian (mis. dana padanan kerja sama industri);
- pemerintah daerah: beasiswa dan bantuan UKT provinsi/kabupaten/kota (mulai dari DIY dan daerah asal mahasiswa terbanyak);
- BUMN dan swasta: program CSR/TJSL pendidikan dari laporan tahunan dan laporan keberlanjutan publik;
- filantropi keagamaan: zakat (BAZNAS/LAZ) dan wakaf produktif untuk pendidikan;
- alumni: potensi sumbangan berbasis jumlah alumni dan pola sumbangan kampus lain;
- internasional: hibah dan program beasiswa lembaga donor dan pemerintah mitra.

Aturan:
- hanya sumber publik dengan tautan dan tanggal; tidak ada angka tanpa sumber;
- porsi untuk UGM selalu berupa rentang dan berlabel "Estimasi";
- katalog bisa diperbarui lewat konektor "Data Publik" (impor CSV/JSON hasil kurasi); prototipe tidak melakukan scraping otomatis;
- katalog menampilkan sumber yang **sudah** mengalir ke UGM (mis. KIP Kuliah, hibah pemerintah Rp173,5 M di 2024) terpisah dari potensi baru, supaya tidak dihitung dua kali.

### 5.2 Operasional dan Efisiensi (P0) [Pemilik: modul; Usulan: isinya]
Data sumber tercatat rinci per unit dan per bulan. [Pemilik]
- belanja per kategori (personil, barang dan jasa, perjalanan, pemeliharaan) per fakultas/direktorat per bulan, tren, dan realisasi terhadap anggaran;
- biaya per mahasiswa per prodi dibanding UKT dan BKT, supaya terlihat prodi yang paling disubsidi;
- utilitas (listrik, air) dan pemeliharaan gedung;
- kinerja unit usaha: entitas anak, rumah sakit/klinik, jasa laboratorium (pendapatan, beban, laba/rugi per unit);
- arus kas dan proyeksi surplus akhir tahun.
Setiap penghematan yang dipilih di sini bisa dikirim sebagai tuas ke simulator UKT.

### 5.3 Riset dan kerja sama (P1) [Usulan]
Pendapatan kontrak per fakultas dan jenis mitra, tren, overhead yang terkumpul vs potensi.

### 5.4 Mahasiswa dan masa studi (P1) [Usulan]
Agregat per prodi: jumlah aktif per jenjang/jalur, retensi, lulus tepat waktu, mahasiswa melewati masa studi normal, dan biaya semester tambahan. Tanpa nama.

### 5.5 Mutu pembelajaran (P2) [Usulan]
Keterlaksanaan perkuliahan, lama umpan balik, kesiapan bukti AMI/akreditasi per prodi. Diturunkan dari konsep Mutu Kelas, data dummy agregat.

### 5.6 Ruang dan aset (P2) [Usulan]
Jam-ruang menganggur dibanding rencana gedung baru; biaya utilitas per ruang/gedung.

### 5.7 SDM akademik (P2) [Usulan]
Rasio dosen:mahasiswa dan beban mengajar per prodi. Tanpa data per orang.

### 5.8 Halaman ringkasan pimpinan (P0) [Usulan]
Satu layar dengan 4–6 angka kunci (celah UKT, surplus/defisit proyeksi, saldo dana abadi vs target, overhead kerja sama, biaya per mahasiswa), masing-masing bisa ditelusuri dan punya "cara dihitung".

## 6. Data dan kalibrasi dummy

Data dummy deterministik (seed tetap) dan dikalibrasi ke angka publik berikut. Angka ini dipakai juga sebagai label "Resmi" di UI.

| Angka | Nilai | Sumber |
|---|---|---|
| Mahasiswa aktif 2025/2026 | ±65 ribu (dibulatkan) | data.ugm.ac.id |
| Mahasiswa 2023/2024 | 60.852 | Laporan Rektor UGM 2024 |
| Proporsi jenjang (data lama, total 46.263) | SV 9,8%; S1 60,8%; S2 19,0%; S3 4,0%; Profesi 4,0%; Spesialis 2,4% | profil UGM (pemilihanmwa.ugm.ac.id) |
| Mahasiswa baru 2025 | 10.629 (S1 8.728; vokasi 1.901) | berita UGM |
| Kuota IUP per tahun | ±1.000–1.150 di 31 prodi | berita UGM |
| Kelompok UKT S1 | 6 kelompok; 1–2 Rp0; 3/4/5 subsidi 75/50/25% | berita/SK UKT S1 |
| Porsi Rp0 di mahasiswa baru (contoh fakultas) | 13–22% | berita FEB, Psikologi |
| Tarif S2/S3/spesialis | median S2 reguler Rp12,25 jt; S3 reguler Rp17 jt; S2 internasional Rp29 jt; BKT S2 median Rp44 jt | SK Rektor 666/UN1.P/KPT/HUKOR/2025 (861 baris tarif, sudah diekstrak) |
| Pendapatan tanpa pembatasan 2024 | Rp3.463,2 M (SPP+UKT 1.096,6; kontrak 905,8; RS/klinik 336,1; hibah 244,1; BPPTNBH 196,5; entitas anak 160,7) | Laporan Keuangan UGM 2024 audited |
| Beban 2024 | Rp3.229,6 M (barang/jasa 1.520,1; personil 1.298,0; perjalanan 170,4; pemeliharaan 84,9; entitas anak 156,1) | idem |
| Surplus 2024 / 2023 | Rp233,6 M / Rp31,9 M | idem |
| APBN terikat (gaji PNS) 2024 | Rp467,8 M | idem |
| Dana abadi 2024 / 2023 | Rp431,5 M / Rp382,2 M | idem |

Aturan kalibrasi [Usulan]:
- total SPP+UKT seluruh jenjang dummy ≈ Rp1,10 T per tahun; total pendapatan dan beban per kategori cocok dengan laporan 2024 (±1%);
- pendapatan UKT S1 reguler dummy berada di kisaran Rp300–400 M per tahun;
- distribusi kelompok UKT dan jalur dibangkitkan per prodi secara masuk akal (prodi mahal seperti kedokteran berbeda dari prodi sosial-humaniora), lalu diskalakan agar total cocok;
- tarif non-S1 diambil langsung dari tabel SK 666/2025 yang sudah diekstrak (berkas JSON akan disertakan di repo);
- tarif S1 per prodi per kelompok: dummy yang realistis (kelompok 6 kira-kira Rp7,5–24,7 jt per semester sesuai sebaran yang diberitakan). [Pembangun boleh menyempurnakan bila menemukan SK UKT S1 resmi]

## 7. Arsitektur

### 7.1 Konektor [Usulan]
- Antarmuka bertipe per domain: `AkademikConnector`, `KeuanganConnector`, `OperasionalConnector`, `RisetConnector`, `AsetConnector`, `SdmConnector`. Setiap metode mengembalikan agregat (per prodi/unit/bulan), tidak pernah baris per orang.
- Implementasi: `Dummy` (seed deterministik, bawaan), `Csv` (impor berkas ekspor dari sistem), dan kerangka `Rest` (API key di env, URL dasar, pemetaan field) serta `SqlReadOnly` (koneksi baca-saja ke replika). Kerangka Rest/SQL diuji dengan server tiruan lokal; tidak pernah menyambung ke server UGM sungguhan dari prototipe.
- Setiap tarikan data disimpan sebagai **snapshot** dengan provenance: sumber, konektor, waktu tarik, label (Resmi/Estimasi/Simulasi).
- Halaman "Sumber data" menampilkan status setiap konektor dan waktu tarik terakhir.

### 7.2 Penyimpanan dan hitung
- Penyimpanan analitik lokal: SQLite (Drizzle + better-sqlite3), sama dengan Mutu Kelas. Volume agregat kecil (puluhan ribu baris). [Usulan]
- Mesin hitung simulator ditulis sebagai fungsi murni TypeScript yang teruji unit (input: snapshot + parameter skenario; output: tabel per tahun). Tidak ada angka dihitung di komponen UI.
- Setiap angka keluaran membawa jejak hitung (rumus dan input) untuk "cara angka ini dihitung".

### 7.3 Aplikasi
- Stack mengikuti Mutu Kelas: Node 24 LTS, Next.js 16.4 (App Router), React 19.3, TypeScript, Tailwind 4, shadcn/ui, Zod, Vitest, Playwright, Biome. Grafik: d3-scale/d3-shape atau SVG sendiri, tanpa pustaka grafik besar. [Usulan]
- Bahasa Indonesia penuh. [Usulan]
- Peran (diganti lewat pengganti peran di mode demo): Rektor/Pimpinan, Wakil Rektor Keuangan, Direktur Keuangan/analis, Dekan (hanya fakultasnya), Admin data. Produksi: SSO UGM ID (tidak dibangun). [Usulan]
- Mode: `/demo` (dummy, siap presentasi) dan kerangka `/sambung` (konfigurasi konektor sungguhan, dinonaktifkan di prototipe). [Usulan]

### 7.4 AI [Usulan]
- Claude API (`claude-opus-5-5`, bisa diganti lewat env) untuk: ringkasan skenario dan draf memo kebijakan untuk rapat, yang selalu memaparkan beberapa opsi beserta untung-ruginya, bukan satu rekomendasi; tanya-jawab bahasa alami atas data ("Berapa defisit 2028 kalau kontrak turun 20%?").
- AI hanya memanggil fungsi hitung sistem (tool use) dan mengutip hasilnya; tidak boleh menyebut angka yang tidak berasal dari hasil fungsi. Diuji.
- Mode simulasi tanpa kunci: jawaban dari skenario contoh.
- Yang dikirim ke AI hanya agregat; tidak ada data pribadi.

## 8. Keamanan dan privasi [Usulan]
- Hanya agregat yang ditarik dan disimpan.
- Kredensial konektor hanya di `.env.local`/penyimpanan rahasia server, tidak pernah di peramban, log, atau git.
- Akses diperiksa di server per peran; Dekan hanya melihat fakultasnya.
- Jejak audit untuk perubahan skenario yang dibagikan, konfigurasi konektor, dan ekspor.

## 9. Mutu
- Unit: mesin hitung simulator (kasus tabel), kalibrasi dummy (total cocok dengan §6), konektor (kontrak antarmuka sama untuk Dummy/Csv/Rest tiruan), otorisasi per peran, AI tidak mengarang angka.
- E2E: alur rapat (susun skenario → uji tekanan → bandingkan → cetak) di 1440 px; ringkasan pimpinan; penelusuran angka sampai prodi.
- Pemeriksa teks: label Resmi/Estimasi/Simulasi ada di setiap angka; tidak ada kata yang menyiratkan data resmi tanpa sumber.
- Aksesibilitas dasar (axe) dan cetak A4 rapi.

## 9a. Cakupan demo pertama [Usulan]
Demo pertama ke pimpinan: P0 saja, yaitu §5.1 (UKT Rp0, termasuk paket opsi), §5.1b (katalog sumber eksternal), §5.2 (Operasional), §5.8 (ringkasan pimpinan), konektor Dummy dan Csv, serta AI dalam mode simulasi. P1 dan P2 menyusul di tahap berikutnya. Tanggal demo belum ditetapkan.

## 10. Diserahkan ke pembangun
- Tata letak layar, komponen, dan visual (formal, tenang, bukan identitas resmi UGM).
- Rumus rinci distribusi dummy selama kalibrasi §6 terpenuhi.
- Format PDF ekspor dan struktur tabel database.
- Pembagian tahapan kerja, mengikuti pola tahap + laporan + gerbang di Prompt Mutu Kelas.

## 11. Sumber
- Laporan Keuangan Konsolidasian UGM 2024 (audited), ppid.ugm.ac.id
- Keputusan Rektor UGM Nomor 666/UN1.P/KPT/HUKOR/2025 tentang UKT Program Profesi dan Pascasarjana TA 2025/2026
- data.ugm.ac.id; Laporan Rektor UGM 2024; berita ugm.ac.id tentang mahasiswa baru 2025 dan kuota IUP; berita FEB dan Psikologi UGM tentang subsidi UKT
