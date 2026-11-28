// Struktur unit dan prodi untuk data dummy. Nama fakultas mengikuti nama publik UGM.
// Daftar prodi S1 dan pemetaan prodi pascasarjana ke fakultas adalah susunan Simulasi.

import type { Jenjang, Prodi, Unit } from "@/lib/konektor/tipe";
import tarifSk from "../../../docs/riset/tarif-ukt-pasca-profesi-2025.json";
import { slug } from "./prng";

export type Rumpun = "kesehatan" | "teknik" | "sains" | "agro" | "soshum";

type DefFakultas = {
  id: string;
  nama: string;
  rumpun: Rumpun;
  s1: string[];
  iup: string[];
};

export const FAKULTAS: DefFakultas[] = [
  {
    id: "biologi",
    nama: "Fakultas Biologi",
    rumpun: "sains",
    s1: ["Biologi"],
    iup: ["Biologi"],
  },
  {
    id: "feb",
    nama: "Fakultas Ekonomika dan Bisnis",
    rumpun: "soshum",
    s1: ["Akuntansi", "Ilmu Ekonomi", "Manajemen"],
    iup: ["Akuntansi", "Ilmu Ekonomi", "Manajemen"],
  },
  {
    id: "farmasi",
    nama: "Fakultas Farmasi",
    rumpun: "kesehatan",
    s1: ["Farmasi"],
    iup: ["Farmasi"],
  },
  {
    id: "filsafat",
    nama: "Fakultas Filsafat",
    rumpun: "soshum",
    s1: ["Filsafat"],
    iup: [],
  },
  {
    id: "geografi",
    nama: "Fakultas Geografi",
    rumpun: "sains",
    s1: [
      "Geografi Lingkungan",
      "Kartografi dan Penginderaan Jauh",
      "Pembangunan Wilayah",
    ],
    iup: ["Geografi Lingkungan"],
  },
  {
    id: "hukum",
    nama: "Fakultas Hukum",
    rumpun: "soshum",
    s1: ["Ilmu Hukum"],
    iup: ["Ilmu Hukum"],
  },
  {
    id: "fib",
    nama: "Fakultas Ilmu Budaya",
    rumpun: "soshum",
    s1: [
      "Antropologi Budaya",
      "Arkeologi",
      "Bahasa dan Kebudayaan Jepang",
      "Bahasa dan Kebudayaan Korea",
      "Bahasa dan Sastra Indonesia",
      "Bahasa dan Sastra Prancis",
      "Sastra Inggris",
      "Pariwisata",
      "Sastra Arab",
      "Sastra Jawa",
      "Sejarah",
    ],
    iup: ["Sastra Inggris"],
  },
  {
    id: "fisipol",
    nama: "Fakultas Ilmu Sosial dan Ilmu Politik",
    rumpun: "soshum",
    s1: [
      "Ilmu Hubungan Internasional",
      "Ilmu Komunikasi",
      "Manajemen dan Kebijakan Publik",
      "Pembangunan Sosial dan Kesejahteraan",
      "Politik dan Pemerintahan",
      "Sosiologi",
    ],
    iup: [
      "Ilmu Hubungan Internasional",
      "Ilmu Komunikasi",
      "Manajemen dan Kebijakan Publik",
    ],
  },
  {
    id: "fkg",
    nama: "Fakultas Kedokteran Gigi",
    rumpun: "kesehatan",
    s1: ["Kedokteran Gigi", "Higiene Gigi"],
    iup: ["Kedokteran Gigi"],
  },
  {
    id: "fkkmk",
    nama: "Fakultas Kedokteran, Kesehatan Masyarakat, dan Keperawatan",
    rumpun: "kesehatan",
    s1: ["Kedokteran", "Ilmu Keperawatan", "Gizi Kesehatan"],
    iup: ["Kedokteran", "Ilmu Keperawatan"],
  },
  {
    id: "fkh",
    nama: "Fakultas Kedokteran Hewan",
    rumpun: "kesehatan",
    s1: ["Kedokteran Hewan"],
    iup: ["Kedokteran Hewan"],
  },
  {
    id: "kehutanan",
    nama: "Fakultas Kehutanan",
    rumpun: "agro",
    s1: ["Kehutanan"],
    iup: ["Kehutanan"],
  },
  {
    id: "mipa",
    nama: "Fakultas Matematika dan Ilmu Pengetahuan Alam",
    rumpun: "sains",
    s1: [
      "Aktuaria",
      "Elektronika dan Instrumentasi",
      "Fisika",
      "Geofisika",
      "Ilmu Komputer",
      "Kimia",
      "Matematika",
      "Statistika",
    ],
    iup: ["Ilmu Komputer", "Kimia"],
  },
  {
    id: "pertanian",
    nama: "Fakultas Pertanian",
    rumpun: "agro",
    s1: [
      "Agronomi",
      "Akuakultur",
      "Ekonomi Pertanian dan Agribisnis",
      "Ilmu Tanah",
      "Manajemen Sumberdaya Akuatik",
      "Mikrobiologi Pertanian",
      "Penyuluhan dan Komunikasi Pertanian",
      "Proteksi Tanaman",
      "Teknologi Hasil Perikanan",
      "Pemuliaan Tanaman",
    ],
    iup: ["Ekonomi Pertanian dan Agribisnis"],
  },
  {
    id: "peternakan",
    nama: "Fakultas Peternakan",
    rumpun: "agro",
    s1: ["Ilmu dan Industri Peternakan"],
    iup: ["Ilmu dan Industri Peternakan"],
  },
  {
    id: "psikologi",
    nama: "Fakultas Psikologi",
    rumpun: "soshum",
    s1: ["Psikologi"],
    iup: ["Psikologi"],
  },
  {
    id: "teknik",
    nama: "Fakultas Teknik",
    rumpun: "teknik",
    s1: [
      "Arsitektur",
      "Perencanaan Wilayah dan Kota",
      "Teknik Biomedis",
      "Teknik Elektro",
      "Teknologi Informasi",
      "Teknik Fisika",
      "Teknik Geodesi",
      "Teknik Geologi",
      "Teknik Industri",
      "Teknik Kimia",
      "Teknik Mesin",
      "Teknik Nuklir",
      "Teknik Sipil",
      "Teknik Lingkungan",
      "Teknik Sumber Daya Air",
    ],
    iup: [
      "Arsitektur",
      "Teknik Elektro",
      "Teknologi Informasi",
      "Teknik Industri",
      "Teknik Kimia",
      "Teknik Mesin",
      "Teknik Sipil",
    ],
  },
  {
    id: "ftp",
    nama: "Fakultas Teknologi Pertanian",
    rumpun: "agro",
    s1: [
      "Teknik Pertanian dan Biosistem",
      "Teknologi Pangan dan Hasil Pertanian",
      "Teknologi Industri Pertanian",
    ],
    iup: ["Teknologi Pangan dan Hasil Pertanian"],
  },
];

export const SEKOLAH = [
  { id: "sv", nama: "Sekolah Vokasi" },
  { id: "sps", nama: "Sekolah Pascasarjana" },
] as const;

export const PRODI_SV = [
  "Teknologi Rekayasa Perangkat Lunak",
  "Teknologi Rekayasa Elektro",
  "Teknologi Rekayasa Mesin",
  "Teknologi Rekayasa Instrumentasi dan Kontrol",
  "Teknologi Survei dan Pemetaan Dasar",
  "Teknologi Veteriner",
  "Akuntansi Sektor Publik",
  "Manajemen dan Penilaian Properti",
  "Pembangunan Ekonomi Kewilayahan",
  "Bahasa Inggris untuk Komunikasi Bisnis dan Profesional",
  "Teknologi Hasil Perkebunan",
  "Pengelolaan Hutan",
];

/** Program profesi. Tarifnya Estimasi karena lampiran Profesi SK 666/2025 belum diekstrak. */
export const PRODI_PROFESI: {
  nama: string;
  unitId: string;
  bobot: number;
  tarif: number;
}[] = [
  {
    nama: "Pendidikan Profesi Dokter",
    unitId: "fkkmk",
    bobot: 30,
    tarif: 12_500_000,
  },
  {
    nama: "Pendidikan Profesi Dokter Gigi",
    unitId: "fkg",
    bobot: 13,
    tarif: 12_500_000,
  },
  {
    nama: "Pendidikan Profesi Apoteker",
    unitId: "farmasi",
    bobot: 16,
    tarif: 8_000_000,
  },
  {
    nama: "Pendidikan Profesi Ners",
    unitId: "fkkmk",
    bobot: 12,
    tarif: 6_000_000,
  },
  {
    nama: "Pendidikan Profesi Dokter Hewan",
    unitId: "fkh",
    bobot: 14,
    tarif: 8_000_000,
  },
  {
    nama: "Program Profesi Insinyur",
    unitId: "teknik",
    bobot: 10,
    tarif: 7_500_000,
  },
  {
    nama: "Pendidikan Profesi Akuntan",
    unitId: "feb",
    bobot: 5,
    tarif: 9_000_000,
  },
];

export const UNIT_LAIN: Unit[] = [
  {
    id: "pusat",
    nama: "Kantor Pusat dan Direktorat (agregat)",
    jenis: "direktorat",
  },
  { id: "dit-penelitian", nama: "Direktorat Penelitian", jenis: "direktorat" },
  { id: "dit-aset", nama: "Direktorat Aset", jenis: "direktorat" },
  {
    id: "dit-ssdi",
    nama: "Direktorat Sistem dan Sumber Daya Informasi",
    jenis: "direktorat",
  },
  { id: "rs", nama: "Rumah Sakit Akademik dan Klinik (agregat)", jenis: "rs" },
  { id: "entitas-anak", nama: "Entitas Anak (agregat)", jenis: "entitas-anak" },
];

export function daftarUnit(): Unit[] {
  return [
    ...FAKULTAS.map(
      (f): Unit => ({ id: f.id, nama: f.nama, jenis: "fakultas" }),
    ),
    ...SEKOLAH.map((s): Unit => ({ id: s.id, nama: s.nama, jenis: "sekolah" })),
    ...UNIT_LAIN,
  ];
}

export function rumpunUnit(unitId: string): Rumpun {
  return FAKULTAS.find((f) => f.id === unitId)?.rumpun ?? "soshum";
}

// ---- Pascasarjana dan Spesialis dari SK 666/2025 ----

type BarisSk = {
  j: "S2" | "S3" | "Spesialis";
  prodi: string;
  jalur: string;
  bkt: number | null;
  ukt: number;
  page: number;
};
export const BARIS_SK = tarifSk as BarisSk[];

export type KategoriPasca =
  | "Reguler"
  | "Kerja Sama"
  | "Internasional"
  | "Eksekutif";

/** Petakan nama jalur SK yang beragam ke empat kategori jalur pascasarjana. */
export function kategoriJalurPasca(jalur: string): KategoriPasca | null {
  const j = jalur.toLowerCase();
  if (/matrikulasi/.test(j)) return null; // biaya matrikulasi, bukan UKT semester
  if (
    /eksekutif|executive|emba|semba|akhir pekan|paruh waktu|kelas jakarta/.test(
      j,
    )
  )
    return "Eksekutif";
  if (
    /internasional|international|wna|asing|linkage|double degree|joint|asean|imba/.test(
      j,
    )
  )
    return "Internasional";
  if (
    /kerja ?sama|kemitraan|lpdp|beasiswa|tugas belajar|knb|bappenas|bpk|bpjs|who/.test(
      j,
    )
  )
    return "Kerja Sama";
  return "Reguler";
}

// Halaman SK berurutan menurut fakultas (abjad). Halaman yang dipakai dua fakultas diselesaikan dengan pola nama.
const HALAMAN_TUNGGAL: [number, number, string][] = [
  [9, 13, "feb"],
  [16, 17, "hukum"],
  [18, 18, "fib"],
  [20, 21, "fisipol"],
  [23, 31, "fkkmk"],
  [33, 34, "fkg"],
  [37, 38, "mipa"],
  [39, 40, "pertanian"],
  [43, 53, "teknik"],
  [54, 55, "ftp"],
  [57, 67, "sps"],
  [68, 68, "sv"],
];
const POLA_HALAMAN_BERSAMA: [RegExp, string][] = [
  [/biologi$/, "biologi"],
  [
    /sains akuntansi|sains ilmu ekonomi|sains manajemen|^doktor ilmu (akuntansi|manajemen|ekonomi)$/,
    "feb",
  ],
  [/filsafat/, "filsafat"],
  [/farmasi/, "farmasi"],
  [/geografi|penginderaan jauh/, "geografi"],
  [/antropologi|humaniora|pengkajian amerika/, "fib"],
  [
    /kebijakan publik|ilmu politik|sosiologi|administrasi publik|pembangunan sosial/,
    "fisipol",
  ],
  [/kesehatan masyarakat|toraks|plastik|kedokteran dan kesehatan/, "fkkmk"],
  [/kedokteran gigi|bedah mulut|penyakit mulut/, "fkg"],
  [/veteriner/, "fkh"],
  [/kehutanan/, "kehutanan"],
  [/fisika|kimia|ilmu komputer/, "mipa"],
  [/perikanan|ilmu pertanian|agribusiness/, "pertanian"],
  [/peternakan/, "peternakan"],
  [/psikologi/, "psikologi"],
  [/arsitektur|perencanaan wilayah/, "teknik"],
  [/teknologi industri pertanian/, "ftp"],
  [/agama dan lintas budaya|ekonomi islam/, "sps"],
];

export function unitPasca(prodi: string, halaman: number): string {
  const rentang = HALAMAN_TUNGGAL.find(
    ([a, b]) => halaman >= a && halaman <= b,
  );
  if (rentang) return rentang[2];
  const p = prodi.toLowerCase();
  const cocok = POLA_HALAMAN_BERSAMA.find(([re]) => re.test(p));
  if (!cocok)
    throw new Error(`Prodi SK tanpa fakultas: ${prodi} (hlm ${halaman})`);
  return cocok[1];
}

export type ProdiPasca = Prodi & {
  /** median UKT per kategori jalur, label Resmi bila semua baris SK sama, Estimasi bila median */
  tarif: Partial<
    Record<KategoriPasca, { ukt: number; label: "Resmi" | "Estimasi" }>
  >;
  bkt: number | null;
};

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

export function daftarProdiPasca(): ProdiPasca[] {
  const peta = new Map<
    string,
    { j: Jenjang; nama: string; halaman: number; baris: BarisSk[] }
  >();
  for (const b of BARIS_SK) {
    const k = `${b.j}|${b.prodi}`;
    const ada = peta.get(k);
    if (ada) ada.baris.push(b);
    else peta.set(k, { j: b.j, nama: b.prodi, halaman: b.page, baris: [b] });
  }
  const hasil: ProdiPasca[] = [];
  for (const { j, nama, halaman, baris } of peta.values()) {
    const kelompok = new Map<KategoriPasca, number[]>();
    for (const b of baris) {
      const k = kategoriJalurPasca(b.jalur);
      if (!k) continue;
      kelompok.set(k, [...(kelompok.get(k) ?? []), b.ukt]);
    }
    if (kelompok.size === 0) continue;
    const tarif: ProdiPasca["tarif"] = {};
    for (const [k, xs] of kelompok) {
      tarif[k] = {
        ukt: median(xs),
        label: xs.every((x) => x === xs[0]) ? "Resmi" : "Estimasi",
      };
    }
    const bkt = baris.find((b) => b.bkt != null)?.bkt ?? null;
    hasil.push({
      id: `${j.toLowerCase()}-${slug(nama)}`,
      nama,
      unitId: unitPasca(nama, halaman),
      jenjang: j,
      iup: false,
      tarif,
      bkt,
    });
  }
  return hasil.sort((a, b) => a.id.localeCompare(b.id));
}
