// Tipe dan skema mesin hitung UKT Rp0 (PROMPT §7.1, §11.2). Nominal selalu rupiah utuh.
import { z } from "zod";
import { KATEGORI_BEBAN, type Label, type Sumber } from "@/lib/konektor/tipe";

export const MODE = ["semuaAngkatan", "angkatanBaru"] as const;
export type ModePeluncuran = (typeof MODE)[number];

export const KELOMPOK_BEBAS = [3, 4, 5, 6] as const;
export type KelompokBebas = (typeof KELOMPOK_BEBAS)[number];

export const KEPASTIAN = ["tinggi", "sedang", "rendah"] as const;
export type Kepastian = (typeof KEPASTIAN)[number];
/** Bobot skor kepastian berbobot rupiah (0–1). */
export const BOBOT_KEPASTIAN: Record<Kepastian, number> = {
  tinggi: 1,
  sedang: 0.5,
  rendah: 0,
};

export const TUAS_ID = [
  "efisiensi",
  "overhead",
  "margin",
  "tarif",
  "sumbangan",
  "eksternal",
  "surplus",
  "danaAbadi",
] as const;
export type TuasId = (typeof TUAS_ID)[number];

const persen = (min: number, max: number) => z.number().min(min).max(max);
const rupiah = z.number().int().nonnegative().max(9e15);

export const SkemaTuas = z.discriminatedUnion("id", [
  z.object({
    id: z.literal("efisiensi"),
    butir: z
      .array(
        z.object({
          kategori: z.string().min(1),
          unitId: z.string().min(1).nullable(),
          persen: persen(0, 0.5),
        }),
      )
      .min(1),
    pagu: rupiah.nullable(),
  }),
  z.object({ id: z.literal("overhead"), persen: persen(0, 0.15) }),
  z.object({ id: z.literal("margin"), persen: persen(0, 0.2) }),
  z.object({
    id: z.literal("tarif"),
    persen: persen(0, 0.3),
    bukaReguler: z.boolean(),
  }),
  z.object({
    id: z.literal("sumbangan"),
    target: rupiah,
    pertumbuhan: persen(-0.5, 1),
  }),
  z.object({
    id: z.literal("eksternal"),
    butir: z.array(
      z
        .object({
          id: z.string().min(1),
          nama: z.string().min(1),
          rendah: rupiah,
          tinggi: rupiah,
          titik: z.enum(["rendah", "tengah", "tinggi"]),
          kepastian: z.enum(KEPASTIAN),
        })
        .refine((b) => b.rendah <= b.tinggi, "rendah melebihi tinggi"),
    ),
  }),
  z.object({ id: z.literal("surplus"), porsi: persen(0, 1) }),
  z.object({ id: z.literal("danaAbadi"), setoran: rupiah }),
]);
export type TuasDipilih = z.infer<typeof SkemaTuas>;

const laju = persen(-0.5, 0.5);
export const SkemaAsumsi = z.object({
  pertumbuhanMahasiswa: laju,
  kenaikanTarif: laju,
  inflasiBiaya: z.object(
    Object.fromEntries(KATEGORI_BEBAN.map((k) => [k, laju])) as Record<
      (typeof KATEGORI_BEBAN)[number],
      typeof laju
    >,
  ),
  pertumbuhanKontrak: laju,
  pertumbuhanBantuan: laju,
  pertumbuhanLain: laju,
  imbalHasilDanaAbadi: persen(0, 0.2),
  /** Pengali jumlah penerima KIP terhadap data (1 = sesuai data). */
  faktorKip: persen(0, 3),
  /** Efek lanjutan: kenaikan peminat Mandiri bila UKT Rp0. */
  kenaikanPeminatMandiri: persen(0, 1),
  /** Efek lanjutan: perubahan jumlah mahasiswa per 1 satuan kenaikan tarif (negatif). */
  elastisitasTarif: persen(-3, 0),
});
export type Asumsi = z.infer<typeof SkemaAsumsi>;

export const TAHUN_HORIZON = { min: 2027, max: 2035 } as const;
const tahun = z.number().int().min(2000).max(2100);

export const SkemaSkenario = z
  .object({
    id: z.string().min(1),
    nama: z.string().min(1),
    urutanKelompok: z.array(z.union(KELOMPOK_BEBAS.map((k) => z.literal(k)))),
    tahunMulai: z.object({ 3: tahun, 4: tahun, 5: tahun, 6: tahun }),
    hapusIpi: z.boolean(),
    /** Bayaran UKT oleh pemerintah lewat KIP berhenti bila UKT menjadi Rp0. */
    kipDihentikan: z.boolean(),
    horizon: z.object({
      dari: z.number().int().min(TAHUN_HORIZON.min).max(TAHUN_HORIZON.max),
      sampai: z.number().int().min(TAHUN_HORIZON.min).max(TAHUN_HORIZON.max),
    }),
    tuas: z.array(SkemaTuas),
    asumsi: SkemaAsumsi,
    efekLanjutan: z.object({ mandiri: z.boolean(), elastisitas: z.boolean() }),
    snapshotIds: z.array(z.string()),
  })
  .refine((s) => s.horizon.dari <= s.horizon.sampai, {
    message: "Horizon: tahun awal melebihi tahun akhir",
    path: ["horizon"],
  })
  .refine(
    (s) =>
      [...s.urutanKelompok].sort().join() === "3,4,5,6" &&
      s.urutanKelompok.every(
        (k, i, a) => i === 0 || s.tahunMulai[a[i - 1]] <= s.tahunMulai[k],
      ),
    {
      message:
        "Urutan kelompok harus memuat 3–6 sekali dan tahun mulai tidak mundur",
      path: ["urutanKelompok"],
    },
  )
  .refine((s) => new Set(s.tuas.map((t) => t.id)).size === s.tuas.length, {
    message: "Setiap tuas hanya boleh dipilih sekali",
    path: ["tuas"],
  });
export type Skenario = z.infer<typeof SkemaSkenario>;

export interface Jejak {
  rumus: string;
  input: Record<string, number>;
  sumber: Sumber[];
}
export interface AngkaTerjejak {
  nilai: number;
  label: Label;
  jejak: Jejak;
}

export interface KontribusiTuas {
  tuasId: TuasId;
  kepastian: Kepastian;
  kapasitas: AngkaTerjejak;
  /** Bagian kapasitas yang dipakai menutup celah. */
  nilai: AngkaTerjejak;
  /** Kapasitas yang tidak terpakai. Tidak ditambahkan ke surplus. */
  kelebihan: AngkaTerjejak;
}

export interface HasilTahun {
  tahun: number;
  celah: AngkaTerjejak;
  kontribusi: KontribusiTuas[];
  sisaCelah: AngkaTerjejak;
  surplusBaseline: AngkaTerjejak;
  surplusAkhir: AngkaTerjejak;
  cadangan: AngkaTerjejak;
  cadanganNegatif: boolean;
  danaAbadi: AngkaTerjejak;
  setoranDanaAbadi: number;
  imbalHasil: AngkaTerjejak;
  imbalHasilDipakai: AngkaTerjejak;
  /** Porsi mahasiswa S1 reguler yang membayar Rp0 secara pribadi (0–1). */
  persenRp0: AngkaTerjejak;
}

export interface HasilMode {
  mode: ModePeluncuran;
  cadanganAwal: AngkaTerjejak;
  danaAbadiAwal: AngkaTerjejak;
  perTahun: HasilTahun[];
}

export interface HasilSkenario {
  skenarioId: string;
  nama: string;
  snapshotIds: string[];
  urutanTuas: TuasId[];
  perMode: Record<ModePeluncuran, HasilMode>;
  peringatan: string[];
}

export interface RincianCelah {
  tahun: number;
  mode: ModePeluncuran;
  total: AngkaTerjejak;
  /** Bagian yang dibayar mahasiswa non-KIP. */
  ukt: number;
  /** Bagian yang dibayar pemerintah lewat KIP. */
  kip: number;
  /** IPI Mandiri baru yang ikut dihapus. */
  ipi: number;
  perKelompok: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  perUnit: { unitId: string; nilai: number }[];
  perProdi: { prodiId: string; unitId: string; nilai: number }[];
  mahasiswa: { total: number; rp0: number };
  persenRp0: number;
}

export interface Tekanan {
  id: string;
  nama: string;
  keterangan: string;
  /** Pengali pendapatan per kategori untuk tahun proyeksi. */
  faktorPendapatan?: Partial<Record<string, number>>;
  /** Surplus baseline mengikuti margin tahun ini (surplus ÷ pendapatan). */
  marginSurplusDariTahun?: number;
  imbalHasilDanaAbadi?: number;
  faktorSumbangan?: number;
}

export interface RingkasanMode {
  tahunRp0Penuh: number | null;
  tahunDefisit: number[];
  tahunDefisitPertama: number | null;
  cadanganTerendah: { nilai: number; tahun: number };
  kebutuhanCadanganTambahan: number;
  totalCelah: number;
  totalSisaCelah: number;
  kepastian: { skor: number; porsi: Record<Kepastian, number> };
}

export interface RingkasanPaket {
  skenarioId: string;
  nama: string;
  perMode: Record<ModePeluncuran, RingkasanMode>;
}

export interface HasilUjiTekanan {
  tekanan: Pick<Tekanan, "id" | "nama" | "keterangan">;
  hasil: HasilSkenario;
  perMode: Record<
    ModePeluncuran,
    Pick<
      RingkasanMode,
      "tahunDefisitPertama" | "kebutuhanCadanganTambahan" | "cadanganTerendah"
    >
  >;
}
