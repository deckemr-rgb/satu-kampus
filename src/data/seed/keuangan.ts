// Keuangan bulanan dummy per unit (label Simulasi). Total tahunan per kategori 2024 sama persis
// dengan laporan keuangan 2024; 2023 mengikuti kolom pembanding; 2025 proyeksi tumbuh (Simulasi).
import {
  beban2024,
  cadanganAwal,
  danaAbadi,
  pendapatan2024,
} from "@/data/resmi";
import {
  type BarisKeuangan,
  KATEGORI_BEBAN,
  KATEGORI_PENDAPATAN,
  type Posisi,
  type Unit,
} from "@/lib/konektor/tipe";
import { bagiSisaTerbesar, rng } from "./prng";
import { daftarUnit, FAKULTAS } from "./struktur";

type KatP = (typeof KATEGORI_PENDAPATAN)[number];
type KatB = (typeof KATEGORI_BEBAN)[number];

export const TAHUN_KEUANGAN = [2023, 2024, 2025] as const;

const P2024 = pendapatan2024.nilai;
const B2024 = beban2024.nilai;

// Kolom pembanding 2023 di laporan 2024 (dari bahan S0). Pos gabungan dipecah dengan rasio 2024.
const P2023_POS = {
  layananPendidikan: 1_274_807_614_949,
  kontrak: 753_194_502_473,
  rsKlinik: 246_899_852_389,
  hibahBpptnbh: 398_137_501_735,
  lain: 319_983_301_145,
};
const B2023: Record<KatB, number> = {
  barangJasa: 1_363_073_261_550,
  personil: 1_145_758_347_002,
  perjalanan: 159_224_033_555,
  pemeliharaan: 91_235_604_894,
  entitasAnak: 201_846_472_011,
};

function pecah(total: number, a: number, b: number): [number, number] {
  const [x, y] = bagiSisaTerbesar(total, [a, b]);
  return [x, y];
}

function pendapatan2023(): Record<KatP, number> {
  const [sppUkt, layananPendidikanLain] = pecah(
    P2023_POS.layananPendidikan,
    P2024.sppUkt,
    P2024.layananPendidikanLain,
  );
  const [hibah, bpptnbh] = pecah(
    P2023_POS.hibahBpptnbh,
    P2024.hibah,
    P2024.bpptnbh,
  );
  const [lainnya, entitasAnak] = pecah(
    P2023_POS.lain,
    P2024.lainnya,
    P2024.entitasAnak,
  );
  return {
    sppUkt,
    layananPendidikanLain,
    hibah,
    bpptnbh,
    kontrak: P2023_POS.kontrak,
    rsKlinik: P2023_POS.rsKlinik,
    lainnya,
    entitasAnak,
  };
}

/** Pertumbuhan 2024 → 2025 untuk proyeksi Simulasi. */
const TUMBUH_2025: Record<KatP | KatB, number> = {
  sppUkt: 0.03,
  layananPendidikanLain: 0.03,
  hibah: 0,
  bpptnbh: 0.02,
  kontrak: 0.06,
  rsKlinik: 0.05,
  lainnya: 0.03,
  entitasAnak: 0.04,
  barangJasa: 0.05,
  personil: 0.05,
  perjalanan: 0.03,
  pemeliharaan: 0.04,
};

export function totalTahunan(tahun: number): {
  pendapatan: Record<KatP, number>;
  beban: Record<KatB, number>;
} {
  const p24 = Object.fromEntries(
    KATEGORI_PENDAPATAN.map((k) => [k, P2024[k]]),
  ) as Record<KatP, number>;
  const b24 = Object.fromEntries(
    KATEGORI_BEBAN.map((k) => [k, B2024[k]]),
  ) as Record<KatB, number>;
  if (tahun === 2024) return { pendapatan: p24, beban: b24 };
  if (tahun === 2023) return { pendapatan: pendapatan2023(), beban: B2023 };
  if (tahun === 2025) {
    const naik = <K extends KatP | KatB>(o: Record<K, number>) =>
      Object.fromEntries(
        Object.entries(o).map(([k, v]) => [
          k,
          Math.round((v as number) * (1 + TUMBUH_2025[k as K])),
        ]),
      ) as Record<K, number>;
    return { pendapatan: naik(p24), beban: naik(b24) };
  }
  throw new Error(`Tahun keuangan dummy tidak tersedia: ${tahun}`);
}

const FAK = FAKULTAS.map((f) => f.id);
const SEK = ["sv", "sps"];

/** Bobot unit per kategori. Bobot fakultas diambil dari porsi pendapatan UKT bila tersedia. */
function bobotUnit(
  kategori: KatP | KatB,
  jenis: "pendapatan" | "beban",
  porsiUkt: Record<string, number>,
): Record<string, number> {
  const akademik = [...FAK, ...SEK];
  const ukuran = (skala: number) =>
    Object.fromEntries(
      akademik.map((u) => [u, (porsiUkt[u] ?? 0.002) * skala]),
    );
  const acak = (
    topik: string,
    skala: number,
    dasar: Record<string, number> = {},
  ) =>
    Object.fromEntries(
      akademik.map((u) => [
        u,
        skala * (dasar[u] ?? 1) * rng(`${topik}:${u}`).antara(0.6, 1.4),
      ]),
    );
  const kunci = `${jenis}:${kategori}`;
  switch (kunci) {
    case "pendapatan:sppUkt":
      return ukuran(1);
    case "pendapatan:layananPendidikanLain":
      return { ...ukuran(0.85), pusat: 0.15 };
    case "pendapatan:hibah":
      return {
        ...acak("hibah", 0.3 / akademik.length),
        pusat: 0.5,
        "dit-penelitian": 0.2,
      };
    case "pendapatan:bpptnbh":
      return { pusat: 1 };
    case "pendapatan:kontrak": {
      const besar = {
        teknik: 4,
        fkkmk: 3.5,
        mipa: 2,
        feb: 1.8,
        pertanian: 1.6,
        geografi: 1.2,
        ftp: 1.1,
        fisipol: 1.1,
      };
      return { ...acak("kontrak", 0.9 / 30, besar), "dit-penelitian": 0.1 };
    }
    case "pendapatan:rsKlinik":
      return { rs: 0.85, fkg: 0.08, fkh: 0.03, psikologi: 0.02, farmasi: 0.02 };
    case "pendapatan:lainnya":
      return {
        ...acak("lainnya", 0.15 / akademik.length),
        pusat: 0.6,
        "dit-aset": 0.25,
      };
    case "pendapatan:entitasAnak":
    case "beban:entitasAnak":
      return { "entitas-anak": 1 };
    case "beban:barangJasa":
      return {
        ...ukuran(0.45),
        pusat: 0.2,
        rs: 0.2,
        "dit-ssdi": 0.06,
        "dit-aset": 0.05,
        "dit-penelitian": 0.04,
      };
    case "beban:personil":
      return {
        ...ukuran(0.65),
        pusat: 0.15,
        rs: 0.15,
        "dit-ssdi": 0.02,
        "dit-aset": 0.02,
        "dit-penelitian": 0.01,
      };
    case "beban:perjalanan":
      return { ...ukuran(0.6), pusat: 0.3, "dit-penelitian": 0.1 };
    case "beban:pemeliharaan":
      return { ...ukuran(0.3), "dit-aset": 0.6, rs: 0.1 };
  }
  throw new Error(`Bobot unit tidak terdefinisi: ${kunci}`);
}

/** Pola musiman bulanan (Jan–Des). */
function polaBulan(
  kategori: KatP | KatB,
  jenis: "pendapatan" | "beban",
): number[] {
  if (
    jenis === "pendapatan" &&
    (kategori === "sppUkt" || kategori === "layananPendidikanLain")
  )
    return [60, 160, 40, 20, 15, 15, 70, 170, 50, 20, 15, 15];
  if (jenis === "pendapatan" && kategori === "bpptnbh")
    return [0, 0, 25, 0, 0, 25, 0, 0, 25, 0, 0, 25];
  if (jenis === "pendapatan")
    return [65, 82, 77, 100, 91, 84, 103, 127, 118, 133, 125, 149];
  if (kategori === "personil")
    return [96, 96, 96, 100, 100, 130, 100, 100, 100, 100, 100, 130];
  return [72, 74, 80, 87, 84, 96, 92, 106, 102, 115, 109, 126];
}

export function bangkitKeuangan(
  porsiUkt: Record<string, number>,
): BarisKeuangan[] {
  const unitValid = new Set(daftarUnit().map((u: Unit) => u.id));
  const baris: BarisKeuangan[] = [];
  for (const tahun of TAHUN_KEUANGAN) {
    const tot = totalTahunan(tahun);
    const semua: ["pendapatan" | "beban", KatP | KatB, number][] = [
      ...KATEGORI_PENDAPATAN.map(
        (k) =>
          ["pendapatan", k, tot.pendapatan[k]] as ["pendapatan", KatP, number],
      ),
      ...KATEGORI_BEBAN.map(
        (k) => ["beban", k, tot.beban[k]] as ["beban", KatB, number],
      ),
    ];
    for (const [jenis, kategori, total] of semua) {
      const bobot = Object.entries(bobotUnit(kategori, jenis, porsiUkt)).sort(
        ([a], [b]) => a.localeCompare(b),
      );
      for (const [u] of bobot)
        if (!unitValid.has(u)) throw new Error(`Unit tidak dikenal: ${u}`);
      const perUnit = bagiSisaTerbesar(
        total,
        bobot.map(([, w]) => w),
      );
      bobot.forEach(([unitId], i) => {
        const perBulan = bagiSisaTerbesar(
          perUnit[i],
          polaBulan(kategori, jenis),
        );
        const r = rng(`anggaran:${tahun}:${jenis}:${kategori}:${unitId}`);
        perBulan.forEach((jumlah, b) => {
          const deviasi =
            jenis === "beban" ? r.antara(-0.04, 0.09) : r.antara(-0.08, 0.05);
          baris.push({
            unitId,
            tahun,
            bulan: b + 1,
            jenis,
            kategori,
            jumlah,
            anggaran: Math.round(jumlah * (1 + deviasi)),
          });
        });
      });
    }
  }
  return baris;
}

export function bangkitPosisi(): Posisi[] {
  return [
    {
      tanggal: "2023-12-31",
      kas: 602_412_056_557,
      investasiJangkaPendek: 241_465_141_507,
      danaAbadi: danaAbadi.nilai[2023],
      label: "Estimasi",
    },
    {
      tanggal: "2024-12-31",
      kas: cadanganAwal.nilai.kas,
      investasiJangkaPendek: cadanganAwal.nilai.investasiJangkaPendek,
      danaAbadi: danaAbadi.nilai[2024],
      label: "Resmi",
    },
  ];
}
