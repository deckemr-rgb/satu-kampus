// JSON kanonik (kunci terurut, baris terurut menurut kunci) dan hash SHA-256 untuk isi snapshot.
import { createHash } from "node:crypto";
import type {
  BarisKeuangan,
  BarisMahasiswa,
  BarisTarif,
  Posisi,
  Prodi,
  Unit,
} from "@/lib/konektor/tipe";

export function jsonKanonik(nilai: unknown): string {
  return JSON.stringify(nilai, (_k, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, (v as Record<string, unknown>)[k]]),
        )
      : v,
  );
}

export const sha256 = (teks: string) =>
  createHash("sha256").update(teks).digest("hex");

const banding = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const urut = <T>(xs: T[], kunci: (x: T) => string) =>
  [...xs].sort((a, b) => banding(kunci(a), kunci(b)));
const pad = (n: number | null, lebar = 4) =>
  String(n ?? 0).padStart(lebar, "0");

export const kunci = {
  unit: (u: Unit) => u.id,
  prodi: (p: Prodi) => p.id,
  mahasiswa: (m: BarisMahasiswa) =>
    [
      m.tahunAkademik,
      m.prodiId,
      m.jalur,
      pad(m.kelompokUkt, 1),
      pad(m.angkatan),
    ].join("|"),
  tarif: (t: BarisTarif) =>
    [t.tahunAkademik, t.prodiId, t.jalur, pad(t.kelompokUkt, 1)].join("|"),
  keuangan: (k: BarisKeuangan) =>
    [k.unitId, pad(k.tahun), pad(k.bulan, 2), k.jenis, k.kategori].join("|"),
  posisi: (p: Posisi) => p.tanggal,
};

export type IsiAkademik = {
  unit: Unit[];
  prodi: Prodi[];
  mahasiswa: BarisMahasiswa[];
  tarif: BarisTarif[];
};
export type IsiKeuangan = { keuangan: BarisKeuangan[]; posisi: Posisi[] };

export function urutkanAkademik(i: IsiAkademik): IsiAkademik {
  return {
    unit: urut(i.unit, kunci.unit),
    prodi: urut(i.prodi, kunci.prodi),
    mahasiswa: urut(i.mahasiswa, kunci.mahasiswa),
    tarif: urut(i.tarif, kunci.tarif),
  };
}

export function urutkanKeuangan(i: IsiKeuangan): IsiKeuangan {
  return {
    keuangan: urut(i.keuangan, kunci.keuangan),
    posisi: urut(i.posisi, kunci.posisi),
  };
}

/** Normalisasi opsional yang dihilangkan (mis. induk undefined) supaya hash sama lintas konektor. */
export function bersihkan<T>(nilai: T): T {
  return JSON.parse(JSON.stringify(nilai)) as T;
}
