// Agregasi dasar atas DataBasis. Fungsi murni, rupiah utuh.
import type {
  BarisKeuangan,
  BarisMahasiswa,
  BarisTarif,
} from "@/lib/konektor/tipe";

export const kunciTarif = (
  b: Pick<BarisTarif, "prodiId" | "jalur" | "kelompokUkt" | "tahunAkademik">,
) => `${b.tahunAkademik}|${b.prodiId}|${b.jalur}|${b.kelompokUkt ?? "-"}`;

/**
 * Pendapatan UKT setahun (dua semester) dari agregat mahasiswa × tarif.
 * Mahasiswa KIP dihitung sebesar tarif yang dibayar pemerintah (uktKipPerSemester).
 */
export function pendapatanUktTahunan(
  mahasiswa: BarisMahasiswa[],
  tarif: BarisTarif[],
  saring: (b: BarisMahasiswa) => boolean = () => true,
): number {
  const peta = new Map(tarif.map((t) => [kunciTarif(t), t]));
  let total = 0;
  for (const m of mahasiswa) {
    if (!saring(m)) continue;
    const t = peta.get(kunciTarif(m));
    if (!t) throw new Error(`Tarif tidak ditemukan: ${kunciTarif(m)}`);
    total +=
      2 *
      ((m.jumlah - m.jumlahKip) * t.uktPerSemester +
        m.jumlahKip * (t.uktKipPerSemester ?? 0));
  }
  return total;
}

export const s1Reguler = (b: BarisMahasiswa) =>
  b.jenjang === "S1" && b.jalur !== "IUP";

export function jumlahKeuangan(
  baris: BarisKeuangan[],
  saring: {
    tahun?: number;
    jenis?: BarisKeuangan["jenis"];
    kategori?: string;
    unitId?: string;
  },
): number {
  let total = 0;
  for (const b of baris) {
    if (saring.tahun != null && b.tahun !== saring.tahun) continue;
    if (saring.jenis && b.jenis !== saring.jenis) continue;
    if (saring.kategori && b.kategori !== saring.kategori) continue;
    if (saring.unitId && b.unitId !== saring.unitId) continue;
    total += b.jumlah;
  }
  return total;
}
