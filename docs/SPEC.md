# Spesifikasi keputusan dan antarmuka

## Alur rapat

Buka ringkasan, periksa celah hingga kelompok prodi, ambil dua atau tiga paket, ubah urutan dan besaran tuas, jalankan uji tekanan, simpan skenario bernama dan ekspor bahan rapat A4. Paket harus menunjukkan tahun pembebasan penuh bersama tahun defisit, cadangan minimum beserta tahun, dan kepastian sumber berbobot kontribusi. Target penggunaan pertama 15 menit.

| Peran | Layar awal | Lingkup tindakan |
|---|---|---|
| Pimpinan | Ringkasan | Banding paket, uji kebijakan, baca memo dan cetak |
| WR Keuangan | Ringkasan keuangan | Telusuri surplus, cadangan, sensitivitas dan sumber |
| Analis keuangan | Penyusun skenario | Koreksi asumsi, telusuri agregat, simpan versi |
| Dekan | Ringkasan fakultas | Baca agregat prodi dalam fakultas yang diizinkan server |
| Admin data | Sumber data | Validasi impor, lihat status snapshot dan audit |

## Layar dan bahasa

Navigasi kiri biru tua, lambang UGM putih dan penanda menu emas. Bar atas menampilkan lokasi serta status prototipe. Kartu menampilkan celah, surplus, kas ditambah investasi jangka pendek, dan dana abadi. Grafik bulanan dan komposisi tahunan membedakan sumber beserta periode. Kartu angka membuka rumus, input, tahun dan sumber. Desktop 1440 px dan proyektor 1280 × 720 menjadi acuan. Layar kecil memakai menu lipat dan tabel bergulir. Foto Balairung menandai pintu masuk simulator. [Panduan warna UGM](https://brand.ugm.ac.id/brand-guideline/pemakaian-warna/)

Nada copy formal dan langsung. Gunakan “Bandingkan paket”, “Uji tekanan”, dan “Cara angka ini dihitung”. Rupiah utuh disimpan di mesin, tampilan memakai lokal id-ID. Setiap angka memiliki status Resmi, Estimasi, Simulasi, atau Asumsi. Defisit diberi tanda minus dan warna peringatan. Sumber potensial disajikan sebagai rentang.

## Snapshot dan model

Snapshot mengikat waktu tarik, label, versi dan hash ke data. Data akademik menghubungkan unit, prodi, jenjang, jalur, angkatan, kelompok UKT, jumlah dan penerima KIP dengan tarif per semester serta IPI sekali masuk. Keuangan menyimpan nominal pendapatan, beban dan anggaran per unit/kategori/bulan. Posisi keuangan per tanggal memisahkan kas, investasi pendek dan dana abadi. Lihat [kontrak penyimpanan](ARCHITECTURE.md).

## Urutan model S2a

1. Hitung pendapatan dan beban baseline nominal per tahun dari snapshot dan asumsi pertumbuhan per kategori. Definisikan surplus baseline sebelum kebijakan.
2. Hitung dampak bagi setiap kelompok yang dibebaskan. UKT tahunan = 2 × ((jumlah − KIP) × tarif umum + KIP × tarif KIP). Masukkan SNBP, SNBT dan Mandiri S1 reguler. Tambahkan IPI sekali untuk mahasiswa Mandiri baru ketika sakelar aktif. Bayaran pemerintah untuk kelompok yang sudah bebas secara pribadi tetap masuk celah bila dihentikan.
3. Terapkan kontribusi tambahan dan efisiensi sebesar minimum antara kapasitas tuas dan sisa celah. Simpan kelebihan secara terpisah. Antarmuka mengizinkan prioritas tujuh sumber pertama, dengan hasil dana abadi terkunci terakhir. Sesuai algoritme §7.1, pagu alokasi surplus selalu dihitung dari baseline positif semula. TDD perlu mencakup prioritas alokasi saat tuas surplus dipindahkan.
4. Alokasikan surplus maksimum sebesar sisa kebutuhan, pagu yang dipilih dan surplus baseline positif. Alokasi mengurangi kebutuhan pendanaan tersisa. Karena sudah masuk baseline, ia tidak menambah surplus akhir.
5. Terapkan hasil dana abadi tahun itu paling akhir hingga sisa celah. Surplus akhir = baseline − celah + kontribusi tambahan yang terpakai + hasil dana abadi terpakai. Cadangan baru = cadangan sebelumnya + surplus akhir, termasuk saat negatif. Saldo dana abadi baru = saldo lama + setoran + hasil tahun itu − hasil terpakai.
6. Lakukan seluruh rangkaian untuk semua angkatan dan angkatan baru per tahun 2027–2031, opsional hingga 2035. Porsi pembebasan berasal dari jumlah mahasiswa per kohor dan jadwal kelompok. Efek lanjutan permintaan Mandiri serta elastisitas harga nonaktif saat awal.

### Kasus hitung tangan untuk TDD

Semua nominal berikut rupiah utuh berskala kecil.

| Kasus | Masukan | Hasil yang harus sama persis |
|---|---|---|
| KIP dan IPI | 10 mahasiswa, 2 KIP, tarif 5 dan tarif KIP 3, dua semester. IPI 7 untuk satu mahasiswa baru Mandiri | Celah 92, atau 99 saat IPI ikut dihapus |
| Surplus dan dana abadi | Baseline 30, celah 100, efisiensi 50, alokasi surplus 30, pokok 200 dan hasil 10, cadangan awal 5 | Sisa 10, surplus akhir −10, cadangan −5, dana abadi 200 |
| Kelebihan | Baseline 20, celah 30, kapasitas efisiensi 50, hasil dana abadi 4, pokok 100 | Efisiensi dipakai 30, kelebihan 20, surplus akhir 20, hasil dipakai 0, saldo 104 |
| Tahun kedua defisit | Cadangan awal −5, surplus akhir −8 | Cadangan −13, kebutuhan cadangan tambahan sepanjang dua tahun 13 |
| Per angkatan | Empat kohor identik dengan celah 25, pembebasan penuh mulai 2027, durasi empat tahun | Celah semua angkatan 100 tiap tahun. Mode baru 25, 50, 75, 100 |

### Tuas dan paket

| Tuas | Batas atau masukan | Risiko yang ditampilkan |
|---|---|---|
| Efisiensi | Kategori, unit, persen dan pagu belanja | Realisasi penghematan |
| Overhead kontrak | Awal 10%, rentang 0–15% | Perpanjangan kontrak |
| Margin usaha | Margin tambahan entitas anak serta RS | Biaya operasi |
| Tarif nonreguler | IUP, pasca internasional dan eksekutif. Awal 5% | Elastisitas, dampak akses |
| Sumbangan | Target tahunan dan pertumbuhan | Kepastian rendah |
| Dana eksternal | Rentang dari katalog, khusus sumber baru | Peluang dan persyaratan |
| Alokasi surplus | Maksimum surplus baseline positif | Volatilitas |
| Imbal hasil dana abadi | Asumsi awal 5%, maksimum hasil tahun berjalan | Hasil investasi, pokok terlindungi |

Paket awal adalah Efisiensi dulu, Kemitraan dan riset, Filantropi dan sumber eksternal, Bertahap hati-hati, serta Cepat penuh. Tampilkan konsekuensi kedua mode dengan kepastian berbobot rupiah. Uji tekanan mencakup surplus 2023, kontrak turun 20%, imbal hasil 2%, bantuan pemerintah turun 15%, dan sumbangan mencapai 25% target. Laporkan tahun defisit pertama dan maksimum kekurangan cadangan sepanjang horizon.

## Batas pratinjau S0

Contoh desain memakai empat kohor sama besar dan parameter ilustratif, tiga sumber tambahan aktif sesuai paket, serta satu uji tekanan kontrak. Di S2a, hasil akan berasal dari mesin penuh dengan tes di atas. Filter tahun pada pratinjau memilih basis historis, dengan horizon proyeksi tetap. Action simpan, otorisasi dan ekspor PDF menjadi bagian aplikasi tahap lanjutan.
