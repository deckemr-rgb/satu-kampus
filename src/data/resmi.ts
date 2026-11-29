// Angka resmi UGM (label "Resmi"). Rupiah utuh. Diverifikasi di S0, akses 2026-11-26.
// Turunan aritmetis menyimpan rumus dan inputnya supaya "cara angka ini dihitung" bisa ditelusuri.

export type SumberResmi = {
  judul: string;
  url: string;
  tanggal: string;
  catatan?: string;
};
export type AngkaResmi<T> = { nilai: T; sumber: SumberResmi; rumus?: string };

const AKSES = "2026-11-26";

export const SUMBER = {
  laporanKeuangan2024: {
    judul: "Laporan Keuangan Konsolidasian UGM 2024 (audited)",
    url: "https://ppid.ugm.ac.id/wp-content/uploads/sites/253/2025/03/Laporan-Keuangan-Universitas-Gadjah-Mada-Tahun-2024-Audited-bersampul.pdf",
    tanggal: AKSES,
  },
  dataUgm: {
    judul: "Data UGM, TA 2025/2026",
    url: "https://data.ugm.ac.id/",
    tanggal: AKSES,
  },
  laporanKinerja2025: {
    judul: "Laporan Kinerja UGM 2025 · halaman 2, Gambar 7",
    url: "https://ppid.ugm.ac.id/wp-content/uploads/sites/253/2026/02/LAPKIN-UGM-2025-FINAL-PPID.pdf#page=22",
    tanggal: "2026-11-29",
    catatan: "Jumlah mahasiswa aktif tingkat universitas per Desember 2025.",
  },
  laporanRektor2024: {
    judul: "Laporan Rektor UGM 2024",
    url: "https://fliphtml5.com/andjl/nwyy/Laporan_Rektor_UGM_2024/",
    tanggal: AKSES,
  },
  profilMwa: {
    judul: "Profil UGM, situs pemilihan MWA",
    url: "https://pemilihanmwa.ugm.ac.id/tentang-ugm-2/",
    tanggal: AKSES,
  },
  pionir2025: {
    judul: "Berita UGM, PIONIR 2025 (10.629 mahasiswa baru)",
    url: "https://ugm.ac.id/en/news/ugm-rector-opens-2025-pionir-orientation-series-to-welcome-10629-new-students/",
    tanggal: AKSES,
  },
  kuotaIup: {
    judul: "Berita UGM, kuota IUP",
    url: "https://ugm.ac.id/id/berita/ugm-buka-kuota-1-010-calon-mahasiswa-untuk-26-prodi-jalur-iup/",
    tanggal: AKSES,
    catatan: "Pengumuman gelombang 2 mencatat 1.154 kursi di 31 prodi.",
  },
  sk666: {
    judul:
      "Keputusan Rektor UGM 666/UN1.P/KPT/HUKOR/2025 (UKT Profesi dan Pascasarjana TA 2025/2026)",
    url: "https://ppds.fkkmk.ugm.ac.id/wp-content/uploads/sites/95/2026/04/UKT-2025.pdf",
    tanggal: AKSES,
    catatan:
      "Ekstrak 861 baris S2/S3/Spesialis. Lampiran Profesi belum diekstrak.",
  },
} as const satisfies Record<string, SumberResmi>;

const lk = SUMBER.laporanKeuangan2024;

export const mahasiswaAktif2025: AngkaResmi<number> & { tampilan: string } = {
  nilai: 65_000,
  tampilan: "±65 ribu",
  sumber: SUMBER.dataUgm,
};

export const mahasiswaAktifDesember2025 = {
  nilai: 60_103,
  periode: "Desember 2025",
  sumber: SUMBER.laporanKinerja2025,
  perJenjang: [
    { jenjang: "Sarjana (S1)", jumlah: 35_259 },
    { jenjang: "Sarjana Terapan (D4)", jumlah: 6_437 },
    { jenjang: "Magister (S2)", jumlah: 11_236 },
    { jenjang: "Doktor (S3)", jumlah: 3_044 },
    { jenjang: "Profesi", jumlah: 2_364 },
    { jenjang: "Spesialis", jumlah: 1_453 },
    { jenjang: "Subspesialis", jumlah: 72 },
    { jenjang: "Non-gelar", jumlah: 238 },
  ],
} as const;
export const mahasiswa2023: AngkaResmi<number> = {
  nilai: 60_852,
  sumber: SUMBER.laporanRektor2024,
};

export const proporsiJenjangLama: AngkaResmi<Record<Jenjang, number>> = {
  nilai: {
    SV: 4_542,
    S1: 28_119,
    S2: 8_798,
    S3: 1_856,
    Profesi: 1_835,
    Spesialis: 1_113,
  },
  sumber: SUMBER.profilMwa,
  rumus: "Total 46.263. Dipakai hanya sebagai proporsi historis.",
};

export const mahasiswaBaru2025: AngkaResmi<{
  total: number;
  s1: number;
  vokasi: number;
}> = {
  nilai: { total: 10_629, s1: 8_728, vokasi: 1_901 },
  sumber: SUMBER.pionir2025,
};

export const kuotaIupPerTahun: AngkaResmi<{
  kursiMin: number;
  kursiMaks: number;
  prodiMin: number;
  prodiMaks: number;
}> = {
  nilai: { kursiMin: 1_010, kursiMaks: 1_154, prodiMin: 26, prodiMaks: 31 },
  sumber: SUMBER.kuotaIup,
};

export const pendapatan2024: AngkaResmi<{
  sppUkt: number;
  layananPendidikanLain: number;
  hibah: number;
  bpptnbh: number;
  kontrak: number;
  rsKlinik: number;
  lainnya: number;
  entitasAnak: number;
  total: number;
}> = {
  nilai: {
    sppUkt: 1_096_612_658_187,
    layananPendidikanLain: 285_952_083_750,
    hibah: 244_123_982_485,
    bpptnbh: 196_475_234_238,
    kontrak: 905_823_894_461,
    rsKlinik: 336_083_508_180,
    lainnya: 237_469_871_811,
    entitasAnak: 160_672_735_965,
    total: 3_463_213_969_077,
  },
  sumber: lk,
  rumus:
    "Layanan pendidikan lain = 1.382.564.741.937 − SPP+UKT. Lainnya = 1.479.377.274.452 − kontrak − RS & klinik. Total = pendapatan tanpa pembatasan.",
};

export const beban2024: AngkaResmi<{
  barangJasa: number;
  personil: number;
  perjalanan: number;
  pemeliharaan: number;
  entitasAnak: number;
  total: number;
}> = {
  nilai: {
    barangJasa: 1_520_055_485_765,
    personil: 1_298_022_533_125,
    perjalanan: 170_448_509_553,
    pemeliharaan: 84_947_127_283,
    entitasAnak: 156_091_991_547,
    total: 3_229_565_647_273,
  },
  sumber: lk,
};

export const surplus: AngkaResmi<{ 2024: number; 2023: number }> = {
  nilai: { 2024: 233_648_321_804, 2023: 31_885_053_679 },
  sumber: lk,
  rumus: "Surplus tanpa pembatasan sebelum pajak.",
};

export const apbnTerikat2024: AngkaResmi<number> = {
  nilai: 467_800_711_325,
  sumber: lk,
  rumus: "Gaji PNS dari APBN. Pendapatan = beban, kontribusi bersih nol.",
};

export const danaAbadi: AngkaResmi<{ 2024: number; 2023: number }> = {
  nilai: { 2024: 431_543_211_434, 2023: 382_215_672_284 },
  sumber: { ...lk, catatan: "Catatan 16" },
};

export const cadanganAwal: AngkaResmi<{
  kas: number;
  investasiJangkaPendek: number;
  total: number;
}> = {
  nilai: {
    kas: 484_426_636_681,
    investasiJangkaPendek: 199_161_619_865,
    total: 683_588_256_546,
  },
  sumber: { ...lk, catatan: "Posisi keuangan konsolidasian 31 Desember 2024" },
  rumus: "Kas dan setara kas + investasi jangka pendek.",
};

export const hibahPemerintah2024: AngkaResmi<number> = {
  nilai: 173_464_667_319,
  sumber: { ...lk, catatan: "Catatan 26" },
};

export const sumbanganPerorangan2024: AngkaResmi<number> = {
  nilai: 1_285_067_791,
  sumber: { ...lk, catatan: "Catatan 26, sumbangan perorangan domestik" },
};

export type Jenjang = "SV" | "S1" | "S2" | "S3" | "Profesi" | "Spesialis";
