# AI Auditor Keuangan

AI Auditor memeriksa dua laporan belanja fiktif langsung di peramban dengan lima aturan. Pemeriksaan merujuk pada buku transaksi, pagu per pos, lampiran bukti, dan median perjalanan dinas tiga bulan sebelumnya. Hasil memuat prioritas, bukti, nomor baris, dan tindak lanjut. Nominal transaksi disimpan sebagai rupiah utuh.

Pada laporan Oktober 2026, auditor menemukan 5 temuan dari 8 transaksi. Tiga temuan berprioritas tinggi. Rekap laporan sebesar Rp365 juta berbeda Rp7 juta dari total buku transaksi sebesar Rp372 juta. Laporan September 2026 menghasilkan nol temuan pada lima aturan yang diperiksa.

Build produksi, 125 tes unit, dan 11 tes browser lulus. Area auditor diperiksa pada lebar 1440 dan 390 piksel tanpa temuan axe serius atau kritis. Mesin aturan lokal menjalankan pemeriksaan dengan biaya API Rp0.

## PDF laporan dan koreksi

PDF awal memuat rekap, buku transaksi, pagu, dan pembanding historis. PDF koreksi menyorot baris terkait dan rekap yang tidak cocok. Kode A01–A05 merujuk ke bukti dan usulan koreksi di halaman kedua. Tabel web memakai kode dan temuan yang sama. Angka sumber dipertahankan agar jejak pemeriksaan dapat ditelusuri.

Build, tiga tes aturan, dan tes browser PDF lulus. Empat keluaran PDF dari dua laporan diperiksa dengan PyMuPDF. Verifikasi Oktober mencakup 5 baris transaksi dan 2 kotak rekap yang tersorot. Area auditor juga diperiksa ulang dengan axe pada lebar 1440 dan 390 piksel.

[Tampilan desktop](../shots/ai-auditor-1440.webp) · [Tampilan ponsel](../shots/ai-auditor-390.webp)
