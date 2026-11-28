// Data contoh kecil untuk tes mesin hitung. Semua nominal rupiah utuh berskala kecil,
// sehingga setiap hasil bisa dihitung tangan (SPEC.md, "Kasus hitung tangan").
import type {
  BarisKeuangan,
  BarisMahasiswa,
  BarisTarif,
  DataBasis,
} from "@/lib/konektor/tipe";
import type { Asumsi, Skenario, TuasDipilih } from "./tipe";

export const TA = "2026/2027";

export const ASUMSI_NOL: Asumsi = {
  pertumbuhanMahasiswa: 0,
  kenaikanTarif: 0,
  inflasiBiaya: {
    barangJasa: 0,
    personil: 0,
    perjalanan: 0,
    pemeliharaan: 0,
    entitasAnak: 0,
  },
  pertumbuhanKontrak: 0,
  pertumbuhanBantuan: 0,
  pertumbuhanLain: 0,
  imbalHasilDanaAbadi: 0.05,
  faktorKip: 1,
  kenaikanPeminatMandiri: 0.1,
  elastisitasTarif: -0.4,
};

type BarisS1 = {
  prodiId?: string;
  unitId?: string;
  jalur?: string;
  kelompok: 1 | 2 | 3 | 4 | 5 | 6 | null;
  angkatan: number;
  jumlah: number;
  kip?: number;
  ukt: number;
  uktKip?: number | null;
  ipi?: number;
  jenjang?: BarisMahasiswa["jenjang"];
};

/** Membangun DataBasis kecil: satu baris mahasiswa per entri dengan tarif yang cocok. */
export function dataKecil(
  baris: BarisS1[],
  keuangan: Omit<BarisKeuangan, "unitId" | "bulan" | "anggaran">[] = [],
  posisi: { tahun: number; kas: number; danaAbadi: number } = {
    tahun: 2026,
    kas: 0,
    danaAbadi: 0,
  },
): DataBasis {
  const mahasiswa: BarisMahasiswa[] = [];
  const tarif: BarisTarif[] = [];
  const kunciTarif = new Set<string>();
  for (const b of baris) {
    const prodiId = b.prodiId ?? "p1";
    const jalur = b.jalur ?? "SNBT";
    const jenjang = b.jenjang ?? "S1";
    mahasiswa.push({
      tahunAkademik: TA,
      unitId: b.unitId ?? "f1",
      prodiId,
      jenjang,
      jalur,
      kelompokUkt: b.kelompok,
      angkatan: b.angkatan,
      jumlah: b.jumlah,
      jumlahKip: b.kip ?? 0,
    });
    const k = `${prodiId}|${jalur}|${b.kelompok}`;
    if (kunciTarif.has(k)) continue;
    kunciTarif.add(k);
    tarif.push({
      tahunAkademik: TA,
      prodiId,
      jenjang,
      jalur,
      kelompokUkt: b.kelompok,
      uktPerSemester: b.ukt,
      ipi: b.ipi ?? 0,
      bkt: null,
      uktKipPerSemester: b.uktKip ?? null,
      label: "Simulasi",
    });
  }
  const prodiIds = [...new Set(mahasiswa.map((m) => m.prodiId))];
  return {
    unit: [
      { id: "f1", nama: "Fakultas Satu", jenis: "fakultas" },
      { id: "f2", nama: "Fakultas Dua", jenis: "fakultas" },
    ],
    prodi: prodiIds.map((id) => {
      const m = mahasiswa.find((x) => x.prodiId === id);
      return {
        id,
        nama: `Prodi ${id}`,
        unitId: m?.unitId ?? "f1",
        jenjang: m?.jenjang ?? "S1",
        iup: m?.jalur === "IUP",
      };
    }),
    mahasiswa,
    tarif,
    keuangan: keuangan.map((k) => ({
      ...k,
      unitId: "f1",
      bulan: 1,
      anggaran: null,
    })),
    posisi: [
      {
        tanggal: `${posisi.tahun}-12-31`,
        kas: posisi.kas,
        investasiJangkaPendek: 0,
        danaAbadi: posisi.danaAbadi,
        label: "Simulasi",
      },
    ],
  };
}

export const pendapatan = (tahun: number, kategori: string, jumlah: number) =>
  ({ tahun, jenis: "pendapatan", kategori, jumlah }) as const;
export const beban = (tahun: number, kategori: string, jumlah: number) =>
  ({ tahun, jenis: "beban", kategori, jumlah }) as const;

export function skenarioKecil(
  ubah: Partial<Skenario> & { tuas?: TuasDipilih[] } = {},
): Skenario {
  return {
    id: "uji",
    nama: "Skenario uji",
    urutanKelompok: [3, 4, 5, 6],
    tahunMulai: { 3: 2027, 4: 2027, 5: 2027, 6: 2027 },
    hapusIpi: false,
    kipDihentikan: true,
    horizon: { dari: 2027, sampai: 2030 },
    tuas: [],
    asumsi: ASUMSI_NOL,
    efekLanjutan: { mandiri: false, elastisitas: false },
    snapshotIds: [],
    ...ubah,
  };
}
