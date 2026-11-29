export const laporanGeografi =
  "https://geo.ugm.ac.id/wp-content/uploads/sites/13/2025/09/Laporan-Dekan-Dies-Natalis-ke-62-FGE-UGM.pdf";

export const kurikulumPublik: Partial<
  Record<string, { nama: string; url: string }>
> = {
  geografi: {
    nama: "Panduan Akademik Sarjana 2025",
    url: "https://geo.ugm.ac.id/wp-content/uploads/sites/13/2025/04/Panduan-akademik-sarjana-FGE-2025.pdf",
  },
  teknik: {
    nama: "Kurikulum Teknik Infrastruktur Lingkungan",
    url: "https://tsipil.ugm.ac.id/id/program-sarjana/program-studi-teknik-infrastruktur-lingkungan/akademik/",
  },
  ftp: {
    nama: "Kurikulum Sarjana Teknik Pertanian 2026",
    url: "https://tpb.tp.ugm.ac.id/id/kurikulum-program-sarjana",
  },
  pertanian: {
    nama: "Panduan Sarjana Fakultas Pertanian 2026",
    url: "https://web.faperta.ugm.ac.id/wp-content/uploads/sites/19/2026/03/Panduan-Sarjana-Faperta-2026_fix_compressed.pdf",
  },
};

type MahasiswaPublik = {
  total: number;
  periode: string;
  judul: string;
  url: string;
  cakupan?: string;
  rincian?: readonly (readonly [nama: string, nilai: number])[];
};

export const mahasiswaPublik: Partial<Record<string, MahasiswaPublik>> = {
  geografi: {
    total: 1602,
    periode: "Awal TA 2025/2026",
    judul: "Laporan Dekan Fakultas Geografi 2025 · halaman 6",
    url: `${laporanGeografi}#page=6`,
    rincian: [
      ["S1", 1350],
      ["S2", 181],
      ["S3", 71],
    ],
  },
  feb: {
    total: 4480,
    periode: "September 2026",
    judul: "Laporan Tahunan Dekan FEB UGM, Dies ke-71",
    url: "https://feb.ugm.ac.id/id/berita/29038-dies-natalis-ke-71-feb-ugm-perkuat-komitmen-kembangkan-pemimpin-inklusif-dan-berkelanjutan",
    cakupan: "Populasi yang dilaporkan mencakup mahasiswa matrikulasi.",
    rincian: [
      ["S1", 2278],
      ["Profesi", 87],
      ["Pascasarjana", 2115],
    ],
  },
  filsafat: {
    total: 828,
    periode: "Agustus 2026",
    judul: "Laporan Dekan Fakultas Filsafat, Dies ke-59",
    url: "https://ugm.ac.id/id/berita/tingkatkan-daya-saing-fakultas-filsafat-ugm-dorong-penguatan-mutu-akademik-dan-tata-kelola/",
    rincian: [
      ["S1", 698],
      ["S2", 71],
      ["S3", 59],
    ],
  },
  sv: {
    total: 8003,
    periode: "2026",
    judul: "Laporan Dekan Sekolah Vokasi, Dies ke-17",
    url: "https://sv.ugm.ac.id/2026/10/27/rapat-terbuka-senat-dies-natalis-ke-17-sv-ugm-tegaskan-transformasi-pendidikan-vokasi-menuju-kancah-global/",
    cakupan: "Mahasiswa aktif Sarjana Terapan.",
  },
  sps: {
    total: 1526,
    periode: "Oktober 2026 · periode berjalan",
    judul: "Laporan Dekan Sekolah Pascasarjana, Dies ke-43",
    url: "https://pasca.ugm.ac.id/laporan-dekan-dalam-agenda-puncak-dies-natalis-ke-43-sekolah-pascasarjana-ugm/",
    cakupan: "Mahasiswa aktif pada program yang dikelola Sekolah Pascasarjana.",
  },
};
