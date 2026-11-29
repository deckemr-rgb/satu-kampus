export const sumberDenah =
  "https://geo.ugm.ac.id/wp-content/uploads/sites/13/2023/12/Peta-Lingkungan-Kampus-Universitas-Gadjah-Mada-2023.pdf";
export const direktoriUgm = "https://ugm.ac.id/id/direktori/";
export const sumberKpi =
  "https://ppid.ugm.ac.id/wp-content/uploads/sites/253/2026/02/LAPKIN-UGM-2025-FINAL-PPID.pdf#page=77";
export const sumberUkt =
  "https://admissions.ugm.ac.id/v26/uang-kuliah-tunggal-ukt-tahun-2026/";

export type Titik = readonly [x: number, y: number];
export type Lokasi = {
  id: string;
  nama: string;
  singkat: string;
  titik: Titik;
  ukuran: readonly [lebar: number, panjang: number, tinggi: number];
  warna: string;
  jenis: "Fakultas" | "Sekolah" | "Rektorat";
  situs: string;
};

// Titik bangunan perwakilan dibaca dari denah UGM 2023. Ukuran model bersifat ilustratif.
function fakultas(
  id: string,
  nama: string,
  singkat: string,
  titik: Titik,
  warna: string,
  situs: string,
  ukuran: Lokasi["ukuran"] = [31, 24, 21],
): Lokasi {
  return {
    id,
    nama: `Fakultas ${nama}`,
    singkat,
    titik,
    warna,
    ukuran,
    jenis: "Fakultas",
    situs: `https://${situs}/`,
  };
}

export const lokasi: Lokasi[] = [
  {
    id: "pusat",
    nama: "Rektorat UGM",
    singkat: "Balairung",
    jenis: "Rektorat",
    titik: [744, 498],
    ukuran: [54, 36, 33],
    warna: "#285a89",
    situs: direktoriUgm,
  },
  fakultas(
    "teknik",
    "Teknik",
    "Teknik",
    [312, 315],
    "#3775c5",
    "ft.ugm.ac.id",
    [60, 36, 30],
  ),
  fakultas(
    "biologi",
    "Biologi",
    "Biologi",
    [570, 362],
    "#438c57",
    "biologi.ugm.ac.id",
  ),
  fakultas(
    "geografi",
    "Geografi",
    "Geografi",
    [661, 374],
    "#139981",
    "geo.ugm.ac.id",
  ),
  fakultas(
    "mipa",
    "Matematika dan Ilmu Pengetahuan Alam",
    "MIPA",
    [607, 460],
    "#6150af",
    "mipa.ugm.ac.id",
    [46, 24, 28],
  ),
  fakultas(
    "fkkmk",
    "Kedokteran, Kesehatan Masyarakat, dan Keperawatan",
    "FK-KMK",
    [484, 553],
    "#b44755",
    "fkkmk.ugm.ac.id",
    [57, 37, 32],
  ),
  fakultas(
    "farmasi",
    "Farmasi",
    "Farmasi",
    [589, 572],
    "#d78332",
    "farmasi.ugm.ac.id",
    [40, 26, 24],
  ),
  fakultas(
    "fkg",
    "Kedokteran Gigi",
    "FKG",
    [436, 666],
    "#a54b83",
    "fkg.ugm.ac.id",
  ),
  fakultas(
    "kehutanan",
    "Kehutanan",
    "Kehutanan",
    [876, 444],
    "#477e46",
    "fkt.ugm.ac.id",
  ),
  fakultas(
    "ftp",
    "Teknologi Pertanian",
    "FTP",
    [851, 533],
    "#d29933",
    "tp.ugm.ac.id",
    [37, 29, 22],
  ),
  fakultas(
    "pertanian",
    "Pertanian",
    "Pertanian",
    [948, 507],
    "#7d973e",
    "web.faperta.ugm.ac.id",
    [35, 30, 26],
  ),
  fakultas(
    "fkh",
    "Kedokteran Hewan",
    "FKH",
    [1089, 469],
    "#167995",
    "fkh.ugm.ac.id",
    [49, 28, 23],
  ),
  fakultas(
    "peternakan",
    "Peternakan",
    "Peternakan",
    [1242, 516],
    "#a86744",
    "fapet.ugm.ac.id",
    [51, 28, 19],
  ),
  fakultas(
    "fisipol",
    "Ilmu Sosial dan Ilmu Politik",
    "FISIPOL",
    [800, 613],
    "#4f64ad",
    "fisipol.ugm.ac.id",
    [37, 28, 31],
  ),
  fakultas(
    "feb",
    "Ekonomika dan Bisnis",
    "FEB",
    [785, 676],
    "#aa7b15",
    "feb.ugm.ac.id",
    [42, 28, 33],
  ),
  fakultas("hukum", "Hukum", "Hukum", [891, 640], "#b6623c", "law.ugm.ac.id"),
  fakultas(
    "filsafat",
    "Filsafat",
    "Filsafat",
    [877, 712],
    "#8360a7",
    "filsafat.ugm.ac.id",
  ),
  fakultas(
    "fib",
    "Ilmu Budaya",
    "FIB",
    [758, 778],
    "#bb526b",
    "fib.ugm.ac.id",
    [45, 26, 26],
  ),
  fakultas(
    "psikologi",
    "Psikologi",
    "Psikologi",
    [848, 788],
    "#1b85b6",
    "psikologi.ugm.ac.id",
    [36, 23, 27],
  ),
  {
    id: "sps",
    nama: "Sekolah Pascasarjana",
    singkat: "Pascasarjana",
    titik: [544, 191],
    ukuran: [36, 26, 25],
    warna: "#8b6e51",
    jenis: "Sekolah",
    situs: "https://www.pasca.ugm.ac.id/",
  },
  {
    id: "sv",
    nama: "Sekolah Vokasi",
    singkat: "Vokasi",
    titik: [439, 921],
    ukuran: [49, 33, 27],
    warna: "#25808a",
    jenis: "Sekolah",
    situs: "https://sv.ugm.ac.id/",
  },
];

export const direktorat = [
  ["akademik", "Pendidikan dan Pengajaran"],
  ["dkia", "Kajian dan Inovasi Akademik"],
  ["dit-penelitian", "Penelitian"],
  ["usaha", "Pengembangan Usaha"],
  ["kemitraan", "Kemitraan dan Relasi Global"],
  ["kemahasiswaan", "Kemahasiswaan"],
  ["pengabdian", "Pengabdian kepada Masyarakat"],
  ["sdm", "Sumber Daya Manusia"],
  ["keuangan", "Keuangan"],
  ["perencanaan", "Perencanaan"],
  ["dit-aset", "Aset"],
  ["dti", "Teknologi Informasi"],
] as const;

// Gambar 33 dan Tabel 8. Rasio pencapaian berasal langsung dari laporan.
export const kpiKampus = [
  {
    nama: "Karier dan studi lanjut lulusan",
    target: 85.21,
    hasil: 85.93,
    capaian: 100.84,
    unit: "%",
  },
  {
    nama: "Aktivitas dan prestasi mahasiswa",
    target: 40,
    hasil: 27.78,
    capaian: 69.45,
    unit: "%",
  },
  {
    nama: "Kegiatan dosen di luar kampus",
    target: 91.14,
    hasil: 91.65,
    capaian: 100.56,
    unit: "%",
  },
  {
    nama: "Praktisi yang mengajar",
    target: 29.81,
    hasil: 30.2,
    capaian: 101.31,
    unit: "%",
  },
  {
    nama: "Luaran dosen yang dimanfaatkan",
    target: 2.44,
    hasil: 2.66,
    capaian: 109.02,
    unit: "",
  },
  {
    nama: "Kemitraan program studi",
    target: 6.23,
    hasil: 6.54,
    capaian: 104.98,
    unit: "",
  },
  {
    nama: "Kelas kolaboratif dan partisipatif",
    target: 78.91,
    hasil: 78.96,
    capaian: 100.06,
    unit: "%",
  },
  {
    nama: "Akreditasi internasional",
    target: 58.9,
    hasil: 60,
    capaian: 101.87,
    unit: "%",
  },
  { nama: "Nilai SAKIP", target: 91, hasil: 94.25, capaian: 103.57, unit: "" },
  {
    nama: "Kinerja anggaran",
    target: 91.82,
    hasil: 87.5,
    capaian: 95.3,
    unit: "",
  },
  {
    nama: "Pembangunan zona integritas",
    target: 50.01,
    hasil: 55,
    capaian: 109.98,
    unit: "%",
  },
] as const;
