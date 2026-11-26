# Pemeriksaan desain Satu Kampus

## Acuan dan keadaan layar

Acuan visual adalah dua lampiran percakapan pengguna tertanggal 26 November 2026, yaitu dashboard Quantro 735 × 490 dan lambang UGM putih pada latar biru 900 × 900. Kedua referensi tersedia sebagai lampiran percakapan. Implementasi menyesuaikan area aplikasi pada gambar ke viewport desktop aktif. Ruang luar bingkai presentasi pada referensi tidak disertakan.

Bukti utama adalah [ringkasan desktop](../shots/S0/ringkasan__1440__pimpinan.webp), [proyektor](../shots/S0/ringkasan__1280__pimpinan.webp), [ponsel](../shots/S0/ringkasan__390__pimpinan.webp) dan [simulator](../shots/S0/simulator__1440__pimpinan.webp). Kondisi ringkasan adalah peran pimpinan, tahun buku 2024, seri Pendapatan. Chromium memakai deviceScaleFactor 1. Viewport 1440 × 900, 1280 × 720 dan 390 × 844 CSS px. Tangkapan penuh masing-masing 1440 × 982, 1280 × 747 dan 390 × 1905. Perbandingan visual menilai susunan dan proporsi area aplikasi. Teks dan data domain menyesuaikan kebutuhan universitas.

## Pemeriksaan visual

| Aspek | Hasil |
|---|---|
| Komposisi | Rel kiri dan bar atas gelap menyatu di desktop. Empat KPI mendahului baris tren dan donat. Baris bawah berisi tiga panel untuk paket, belanja dan akses simulator. Urutan baca mengikuti referensi |
| Tipografi | Segoe UI lokal, angka utama besar, judul panel lebih tebal, label sumber disandingkan langsung dengan nilai. Angka rupiah dan label panjang diperiksa pada desktop dan ponsel |
| Ritme dan kedalaman | Kartu berbingkai tipis dengan radius kecil, jarak konsisten, ruang grafik lebih lebar daripada komposisi. Mode proyektor memadatkan panel dan tinggi grafik |
| Warna | Biru tua pada navigasi dan kartu utama, kuning pada seri grafik, navigasi aktif dan CTA. Warna negatif disertai tanda minus. Warna latar panel menjaga angka sebagai fokus |
| Aset | Lambang putih menggunakan raster dari Brand Office UGM, dipasang proporsional. Foto Gedung Pusat berasal dari UGM. Ikon Phosphor lokal memiliki ketebalan seragam. Grafik dibangun dari data |
| Copy | Bahasa Indonesia, pemisahan status Resmi/Simulasi/Asumsi dan pemberitahuan prototipe. Kartu angka punya detail nominal utuh di balik tampilan ringkas |

## Perbaikan dan verifikasi ulang

- P2, ringkasan desktop. Versi awal memakai header putih dan dua panel pada baris bawah. Header diselaraskan dengan rel biru tua, panel belanja diletakkan di antara paket dan simulator. Tangkapan akhir menampilkan susunan tiga panel.
- P2, tampilan proyektor. Tinggi grafik dan panel dikurangi untuk menjaga tombol simulator terlihat di area rapat. Screenshot 1280 menunjukkan hasil akhir.
- P2, aksesibilitas. Kontras teks footer ditingkatkan. Menu ponsel yang tertutup dikeluarkan dari urutan fokus. Pengambilan screenshot akhir menonaktifkan animasi agar rel tidak terekam saat bergeser.
- Pemeriksaan terfokus meliputi keterbacaan lambang dan nama pada rel kiri, label tahunan dua batang pada KPI, total di tengah donat, angka persen masing-masing kategori, kontrol grafik dan pembungkusan tabel dua mode di ponsel.
- Interaksi yang dijalankan meliputi ganti tahun, buka/tutup detail, peralihan seri, komposisi, pemilihan paket, uji tekanan, penggeser efisiensi, perpindahan asumsi Operasional ke simulator dan navigasi seluler.
- Nol galat konsol/halaman dalam uji interaksi. Nol pelanggaran aturan WCAG yang dipindai axe pada lima layar desktop serta ringkasan proyektor dan seluler setelah perbaikan. Uji peramban menggunakan Chromium lokal karena host browser dalam aplikasi tidak tersedia.
- Belum diuji di proyektor fisik, pembaca layar atau sesi rapat dengan pimpinan. Batas validasi model kebijakan tercantum di [laporan tahap](../laporan/S0.md).

final result: passed
