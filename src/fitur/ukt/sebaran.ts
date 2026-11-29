import { kunciTarif, s1Reguler } from "@/lib/agregat";
import type { BarisMahasiswa, BarisTarif, Label } from "@/lib/konektor/tipe";

export const rentangUkt = [
  { label: "Rp0", kecil: "0", maksimum: 0 },
  { label: ">Rp0–Rp2,5 juta", kecil: "≤2,5", maksimum: 2_500_000 },
  { label: ">Rp2,5–Rp5 juta", kecil: "≤5", maksimum: 5_000_000 },
  { label: ">Rp5–Rp10 juta", kecil: "≤10", maksimum: 10_000_000 },
  { label: ">Rp10–Rp15 juta", kecil: "≤15", maksimum: 15_000_000 },
  { label: ">Rp15–Rp25 juta", kecil: "≤25", maksimum: 25_000_000 },
  { label: ">Rp25 juta", kecil: ">25", maksimum: Infinity },
] as const;

export const jenisUkt = ["reguler", "lain"] as const;
export type JenisUkt = (typeof jenisUkt)[number];
export type Jumlah = Record<JenisUkt, number>;
export type UnitUkt = { id: string; nama: string; kode: string };
export type SebaranUnit = UnitUkt & {
  ada: boolean;
  sel: Jumlah[];
  total: Jumlah;
  tanpaTarif: Jumlah;
};
export type SebaranTahun = { tahun: string; label: Label; unit: SebaranUnit[] };

const tingkatKetidakpastian: Record<Label, number> = {
  Resmi: 0,
  Estimasi: 1,
  Asumsi: 2,
  Simulasi: 3,
};
const nol = (): Jumlah => ({ reguler: 0, lain: 0 });

export function kelompokTarif(nominal: number) {
  return rentangUkt.findIndex((r) => nominal <= r.maksimum);
}

export function susunSebaranUKT(
  mahasiswa: BarisMahasiswa[],
  tarif: BarisTarif[],
  unit: UnitUkt[],
  labelSnapshot: Label,
): SebaranTahun[] {
  const tarifDiTahun = new Map(tarif.map((t) => [kunciTarif(t), t]));
  const posisiUnit = new Map(unit.map((u, i) => [u.id, i]));
  const perTahun = new Map<string, SebaranTahun>();

  for (const m of mahasiswa) {
    const posisi = posisiUnit.get(m.unitId);
    if (posisi === undefined) continue;
    let yangAktif = perTahun.get(m.tahunAkademik);
    if (!yangAktif) {
      yangAktif = {
        tahun: m.tahunAkademik,
        label: labelSnapshot,
        unit: unit.map((u) => ({
          ...u,
          ada: false,
          sel: rentangUkt.map(nol),
          total: nol(),
          tanpaTarif: nol(),
        })),
      };
      perTahun.set(m.tahunAkademik, yangAktif);
    }

    const hasil = yangAktif.unit[posisi];
    hasil.ada = true;
    const jenis = s1Reguler(m) ? "reguler" : "lain";
    const cocok = tarifDiTahun.get(kunciTarif(m));
    if (!cocok || cocok.jenjang !== m.jenjang) {
      hasil.tanpaTarif[jenis] += m.jumlah;
      continue;
    }
    hasil.sel[kelompokTarif(cocok.uktPerSemester)][jenis] += m.jumlah;
    hasil.total[jenis] += m.jumlah;
    if (
      m.jumlah > 0 &&
      tingkatKetidakpastian[cocok.label] >
        tingkatKetidakpastian[yangAktif.label]
    )
      yangAktif.label = cocok.label;
  }

  return Array.from(perTahun.values()).sort((a, b) =>
    b.tahun.localeCompare(a.tahun),
  );
}
