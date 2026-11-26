// Seluruh nilai dasar dalam rupiah utuh. Angka bulanan dan kebijakan berupa contoh desain.
const laporan =
  "https://ppid.ugm.ac.id/wp-content/uploads/sites/253/2025/03/Laporan-Keuangan-Universitas-Gadjah-Mada-Tahun-2024-Audited-bersampul.pdf";
const tahunData = {
  2024: {
    pendapatan: 3463213969077,
    beban: 3229565647273,
    kas: 484426636681,
    investasi: 199161619865,
    abadi: 431543211434,
    pos: [
      1382564741937, 905823894461, 336083508180, 440599216723, 398142607776,
    ],
    belanja: [
      1520055485765, 1298022533125, 170448509553, 84947127283, 156091991547,
    ],
    reguler: 24000,
    kip: 2400,
    tarif: 8000000,
    tarifKip: 2000000,
  },
  2023: {
    pendapatan: 2993022772691,
    beban: 2961137719012,
    kas: 602412056557,
    investasi: 241465141507,
    abadi: 382215672284,
    pos: [
      1274807614949, 753194502473, 246899852389, 398137501735, 319983301145,
    ],
    belanja: [
      1363073261550, 1145758347002, 159224033555, 91235604894, 201846472011,
    ],
    reguler: 23500,
    kip: 2350,
    tarif: 7600000,
    tarifKip: 1900000,
  },
};
const posNama = [
  "Layanan pendidikan",
  "Kontrak & kerja sama",
  "Rumah sakit & klinik",
  "Hibah & BPPTNBH",
  "Pendapatan lain",
];
const bebanNama = [
  "Barang dan jasa",
  "Belanja personil",
  "Perjalanan",
  "Pemeliharaan",
  "Entitas anak",
];
const palette = ["#173f60", "#e4b545", "#5887a4", "#95b3c2", "#d8e2e8"];
const bulan = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const paket = [
  {
    nama: "Efisiensi dulu",
    ikon: "sliders-horizontal",
    warna: "blue",
    tuas: "Efisiensi belanja",
    mulai: 2027,
    penuh: 2030,
    efisiensi: 5,
    overhead: 5,
  },
  {
    nama: "Kemitraan dan riset",
    ikon: "circles-three",
    warna: "gold",
    tuas: "Overhead kontrak",
    mulai: 2027,
    penuh: 2030,
    efisiensi: 2,
    overhead: 12,
  },
  {
    nama: "Bertahap hati-hati",
    ikon: "stack",
    warna: "teal",
    tuas: "Pembebasan bertahap",
    mulai: 2028,
    penuh: 2031,
    efisiensi: 3,
    overhead: 4,
  },
  {
    nama: "Filantropi dan sumber eksternal",
    ikon: "graduation-cap",
    warna: "gold",
    tuas: "Sumbangan baru",
    mulai: 2027,
    penuh: 2030,
    efisiensi: 2,
    overhead: 3,
    donasi: 50000000000,
  },
  {
    nama: "Cepat penuh",
    ikon: "trend-up",
    warna: "blue",
    tuas: "Peluncuran serentak",
    mulai: 2027,
    penuh: 2027,
    efisiensi: 4,
    overhead: 8,
  },
];
const celah = (d: BasisContoh) =>
  2 * ((d.reguler - d.kip) * d.tarif + d.kip * d.tarifKip);
function distribusi(total: number, bobot: number[]) {
  const pembagi = bobot.reduce((a, b) => a + b, 0);
  const hasil = bobot.map((n) => Math.floor((total * n) / pembagi));
  hasil[hasil.length - 1] += total - hasil.reduce((a, b) => a + b, 0);
  return hasil;
}
const seri = (d: BasisContoh, jenis: "pendapatan" | "beban") =>
  distribusi(
    d[jenis],
    jenis === "pendapatan"
      ? [65, 82, 77, 100, 91, 84, 103, 127, 118, 133, 125, 149]
      : [72, 74, 80, 87, 84, 96, 92, 106, 102, 115, 109, 126],
  );
function proyeksi(
  d: BasisContoh,
  p: PaketContoh,
  baru: boolean,
  persen = p.efisiensi,
  tekan = false,
) {
  let cadangan = d.kas + d.investasi;
  return Array.from({ length: 5 }, (_, i) => {
    const tahun = 2027 + i;
    const tahap = (t: number) =>
      Math.max(0, Math.min(1, (t - p.mulai + 1) / (p.penuh - p.mulai + 1)));
    const porsi = baru
      ? [0, 1, 2, 3].reduce((a, k) => a + tahap(tahun - k), 0) / 4
      : tahap(tahun);
    const butuh = Math.round(celah(d) * porsi);
    const kontrak = Math.round(d.pos[1] * (tekan ? 0.8 : 1));
    const dasar = d.pendapatan - d.beban - (d.pos[1] - kontrak);
    const tambahan = Math.min(
      butuh,
      Math.round(
        (d.belanja[0] * persen) / 100 +
          (kontrak * p.overhead) / 100 +
          (p.donasi || 0),
      ),
    );
    const akhir = dasar - butuh + tambahan;
    cadangan += akhir;
    return { tahun, porsi, butuh, tambahan, akhir, cadangan };
  });
}

export type TahunBuku = keyof typeof tahunData;
export type BasisContoh = (typeof tahunData)[TahunBuku];
export type PaketContoh = (typeof paket)[number];
export {
  bebanNama,
  bulan,
  celah,
  laporan,
  paket,
  palette,
  posNama,
  proyeksi,
  seri,
  tahunData,
};
