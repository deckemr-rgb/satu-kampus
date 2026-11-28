// Kontrak konektor (§11.1). Semua metode mengembalikan agregat per prodi/unit/bulan.
// Tidak ada tipe yang memuat baris per orang. Nominal selalu rupiah utuh.
import { z } from "zod";

export const LABEL = ["Resmi", "Estimasi", "Simulasi", "Asumsi"] as const;
export const JENJANG = [
  "SV",
  "S1",
  "S2",
  "S3",
  "Profesi",
  "Spesialis",
] as const;
export const JALUR_S1 = ["SNBP", "SNBT", "Mandiri", "IUP"] as const;
export const JALUR_PASCA = [
  "Reguler",
  "Kerja Sama",
  "Internasional",
  "Eksekutif",
] as const;
export const JENIS_UNIT = [
  "fakultas",
  "sekolah",
  "direktorat",
  "entitas-anak",
  "rs",
] as const;
export const KATEGORI_PENDAPATAN = [
  "sppUkt",
  "layananPendidikanLain",
  "hibah",
  "bpptnbh",
  "kontrak",
  "rsKlinik",
  "lainnya",
  "entitasAnak",
] as const;
export const KATEGORI_BEBAN = [
  "barangJasa",
  "personil",
  "perjalanan",
  "pemeliharaan",
  "entitasAnak",
] as const;
export const DOMAIN = ["akademik", "keuangan"] as const;

export type Label = (typeof LABEL)[number];
export type Jenjang = (typeof JENJANG)[number];
export type Domain = (typeof DOMAIN)[number];

const rupiah = z.number().int().nonnegative().max(9e15);
const rupiahBertanda = z.number().int().min(-9e15).max(9e15);
const tahunAkademik = z.string().regex(/^\d{4}\/\d{4}$/);
const kelompok = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
]);

export const SkemaSumber = z.object({
  judul: z.string().min(1),
  url: z.string().url().optional(),
  tanggal: z.string(),
});
export type Sumber = z.infer<typeof SkemaSumber>;

export const SkemaUnit = z.object({
  id: z.string().min(1),
  nama: z.string().min(1),
  jenis: z.enum(JENIS_UNIT),
  induk: z.string().optional(),
});
export type Unit = z.infer<typeof SkemaUnit>;

export const SkemaProdi = z.object({
  id: z.string().min(1),
  nama: z.string().min(1),
  unitId: z.string().min(1),
  jenjang: z.enum(JENJANG),
  iup: z.boolean(),
});
export type Prodi = z.infer<typeof SkemaProdi>;

export const SkemaBarisMahasiswa = z
  .object({
    tahunAkademik,
    unitId: z.string().min(1),
    prodiId: z.string().min(1),
    jenjang: z.enum(JENJANG),
    jalur: z.string().min(1),
    kelompokUkt: kelompok.nullable(),
    angkatan: z.number().int().min(2000).max(2100),
    jumlah: z.number().int().nonnegative(),
    jumlahKip: z.number().int().nonnegative(),
  })
  .refine((b) => b.jumlahKip <= b.jumlah, {
    message: "jumlahKip melebihi jumlah",
    path: ["jumlahKip"],
  });
export type BarisMahasiswa = z.infer<typeof SkemaBarisMahasiswa>;

export const SkemaBarisTarif = z.object({
  tahunAkademik,
  prodiId: z.string().min(1),
  jenjang: z.enum(JENJANG),
  jalur: z.string().min(1),
  kelompokUkt: kelompok.nullable(),
  uktPerSemester: rupiah,
  ipi: rupiah,
  bkt: rupiah.nullable(),
  /** Yang dibayar pemerintah per mahasiswa KIP per semester (S1/SV reguler). */
  uktKipPerSemester: rupiah.nullable(),
  label: z.enum(LABEL),
});
export type BarisTarif = z.infer<typeof SkemaBarisTarif>;

export const SkemaBarisKeuangan = z.object({
  unitId: z.string().min(1),
  tahun: z.number().int().min(2000).max(2100),
  bulan: z.number().int().min(1).max(12),
  jenis: z.enum(["pendapatan", "beban"]),
  kategori: z.string().min(1),
  jumlah: rupiahBertanda,
  anggaran: rupiahBertanda.nullable(),
});
export type BarisKeuangan = z.infer<typeof SkemaBarisKeuangan>;

export const SkemaPosisi = z.object({
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kas: rupiah,
  investasiJangkaPendek: rupiah,
  danaAbadi: rupiah,
  label: z.enum(LABEL),
});
export type Posisi = z.infer<typeof SkemaPosisi>;

export interface AkademikConnector {
  unit(): Promise<Unit[]>;
  prodi(): Promise<Prodi[]>;
  mahasiswa(tahunAkademik: string): Promise<BarisMahasiswa[]>;
  tarif(tahunAkademik: string): Promise<BarisTarif[]>;
  /** Tahun akademik yang tersedia di sumber, urut naik. */
  tahunAkademik(): Promise<string[]>;
}

export interface KeuanganConnector {
  keuangan(dariTahun: number, sampaiTahun: number): Promise<BarisKeuangan[]>;
  /** Posisi pada tanggal tutup buku yang tersedia, urut naik. */
  posisi(): Promise<Posisi[]>;
}

export interface InfoKonektor {
  jenis: "dummy" | "csv" | "rest" | "sql";
  deskripsi: string;
  label: Label;
}

export type KonektorAkademik = AkademikConnector & { info: InfoKonektor };
export type KonektorKeuangan = KeuanganConnector & { info: InfoKonektor };

/** Semua agregat yang dibutuhkan mesin hitung dan layar. */
export interface DataBasis {
  unit: Unit[];
  prodi: Prodi[];
  mahasiswa: BarisMahasiswa[];
  tarif: BarisTarif[];
  keuangan: BarisKeuangan[];
  posisi: Posisi[];
}

/** Nama kolom yang menandakan data per orang. Ditolak di impor dan skema. */
export const KOLOM_PER_ORANG =
  /^(nim|nik|nip|nidn|nisn|npwp|nama_?(mahasiswa|pegawai|dosen|lengkap)|email|surel|telepon|no_?hp|alamat|tanggal_?lahir)$/i;
