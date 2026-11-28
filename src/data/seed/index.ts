// Dataset dummy lengkap. Deterministik: dipanggil berkali-kali menghasilkan isi yang sama persis.
import type { DataBasis } from "@/lib/konektor/tipe";
import { bangkitAkademik, TAHUN_AKADEMIK } from "./akademik";
import { pendapatanUktTahunan } from "./kalibrasi";
import { bangkitKeuangan, bangkitPosisi } from "./keuangan";
import { daftarUnit } from "./struktur";

export { TAHUN_AKADEMIK } from "./akademik";
export { TAHUN_KEUANGAN } from "./keuangan";

let tembolok: DataBasis | null = null;

export function bangkitDataset(): DataBasis {
  if (tembolok) return tembolok;
  const unit = daftarUnit();
  const { prodi, mahasiswa, tarif } = bangkitAkademik();
  // Porsi pendapatan UKT per unit (TA 2024/2025) menjadi bobot alokasi SPP+UKT bulanan.
  const ta = TAHUN_AKADEMIK[0];
  const m = mahasiswa.filter((b) => b.tahunAkademik === ta);
  const t = tarif.filter((b) => b.tahunAkademik === ta);
  const total = pendapatanUktTahunan(m, t);
  const porsiUkt: Record<string, number> = {};
  for (const u of unit) {
    const v = pendapatanUktTahunan(m, t, (b) => b.unitId === u.id);
    if (v > 0) porsiUkt[u.id] = v / total;
  }
  tembolok = {
    unit,
    prodi,
    mahasiswa,
    tarif,
    keuangan: bangkitKeuangan(porsiUkt),
    posisi: bangkitPosisi(),
  };
  return tembolok;
}
