// Air terjun satu tahun (PROMPT §7.1 langkah 3–8). Fungsi murni, rupiah utuh.
import type { Kepastian, TuasId } from "./tipe";

export interface MasukanAirTerjun {
  celah: number;
  surplusBaseline: number;
  /** Tuas 1–7 menurut prioritas. Dana abadi tidak termasuk; selalu diterapkan terakhir. */
  tuas: {
    tuasId: Exclude<TuasId, "danaAbadi">;
    kapasitas: number;
    kepastian: Kepastian;
  }[];
  danaAbadi: { saldo: number; setoran: number; imbalHasil: number };
  cadanganSebelumnya: number;
}

export interface HasilAirTerjun {
  kontribusi: {
    tuasId: Exclude<TuasId, "danaAbadi">;
    kepastian: Kepastian;
    kapasitas: number;
    dipakai: number;
    kelebihan: number;
  }[];
  sisaSebelumDanaAbadi: number;
  imbalHasilDipakai: number;
  sisaCelah: number;
  /** Jumlah kontribusi tuas yang menambah uang (semua kecuali alokasi surplus). */
  tambahan: number;
  surplusAkhir: number;
  cadangan: number;
  danaAbadi: number;
}

export function hitungAirTerjun(m: MasukanAirTerjun): HasilAirTerjun {
  let sisa = Math.max(0, m.celah);
  let tambahan = 0;
  const kontribusi: HasilAirTerjun["kontribusi"] = [];
  for (const t of m.tuas) {
    // Tuas 7 dihitung dari surplus baseline semula, bukan dari hasil tuas lain.
    const kapasitas =
      t.tuasId === "surplus"
        ? Math.min(Math.max(0, t.kapasitas), Math.max(0, m.surplusBaseline))
        : Math.max(0, t.kapasitas);
    const dipakai = Math.min(sisa, kapasitas);
    sisa -= dipakai;
    if (t.tuasId !== "surplus") tambahan += dipakai;
    kontribusi.push({
      tuasId: t.tuasId,
      kepastian: t.kepastian,
      kapasitas,
      dipakai,
      kelebihan: kapasitas - dipakai,
    });
  }
  const sisaSebelumDanaAbadi = sisa;
  const hasil = Math.max(0, m.danaAbadi.imbalHasil);
  const imbalHasilDipakai = Math.min(sisa, hasil);
  sisa -= imbalHasilDipakai;
  const surplusAkhir =
    m.surplusBaseline - m.celah + tambahan + imbalHasilDipakai;
  return {
    kontribusi,
    sisaSebelumDanaAbadi,
    imbalHasilDipakai,
    sisaCelah: sisa,
    tambahan,
    surplusAkhir,
    cadangan: m.cadanganSebelumnya + surplusAkhir,
    danaAbadi:
      m.danaAbadi.saldo + m.danaAbadi.setoran + hasil - imbalHasilDipakai,
  };
}

/** Cadangan tambahan agar cadangan tidak pernah negatif sepanjang horizon. */
export function kebutuhanCadangan(cadangan: number[]): number {
  return Math.max(0, -Math.min(0, ...cadangan));
}
