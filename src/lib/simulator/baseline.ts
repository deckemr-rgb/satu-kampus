// Proyeksi baseline tanpa kebijakan (SPEC.md langkah 1) dan asumsi bawaan (§7.1 Asumsi).
import {
  type DataBasis,
  KATEGORI_BEBAN,
  type Label,
} from "@/lib/konektor/tipe";
import type { Asumsi } from "./tipe";

export interface TahunBaseline {
  tahun: number;
  /** "Data" untuk tahun yang ada di snapshot, "Proyeksi" untuk tahun sesudahnya. */
  asal: "Data" | "Proyeksi";
  pendapatan: Record<string, number>;
  beban: Record<string, number>;
  totalPendapatan: number;
  totalBeban: number;
  surplus: number;
}

export interface Proyeksi {
  tahunDasar: number;
  posisiAwal: {
    tahun: number;
    cadangan: number;
    danaAbadi: number;
    label: Label;
  };
  perTahun: Map<number, TahunBaseline>;
  /** Beban kategori di unit (null = semua unit) pada tahun t, dibulatkan. */
  bebanUnit(tahun: number, kategori: string, unitId: string | null): number;
}

export interface TekananBaseline {
  faktorPendapatan?: Partial<Record<string, number>>;
  marginSurplus?: number;
}

interface Ringkas {
  tahunDasar: number;
  perTahun: Map<
    number,
    { pendapatan: Record<string, number>; beban: Record<string, number> }
  >;
  /** kategori → unit → beban tahun dasar. */
  bebanDasarUnit: Map<string, Map<string, number>>;
}

const tembolok = new WeakMap<DataBasis, Ringkas>();

function ringkas(data: DataBasis): Ringkas {
  const ada = tembolok.get(data);
  if (ada) return ada;
  if (data.keuangan.length === 0) throw new Error("Data keuangan kosong");
  const perTahun: Ringkas["perTahun"] = new Map();
  let tahunDasar = Number.NEGATIVE_INFINITY;
  for (const b of data.keuangan) {
    tahunDasar = Math.max(tahunDasar, b.tahun);
    const t = perTahun.get(b.tahun) ?? { pendapatan: {}, beban: {} };
    const sisi = b.jenis === "pendapatan" ? t.pendapatan : t.beban;
    sisi[b.kategori] = (sisi[b.kategori] ?? 0) + b.jumlah;
    perTahun.set(b.tahun, t);
  }
  const bebanDasarUnit: Ringkas["bebanDasarUnit"] = new Map();
  for (const b of data.keuangan) {
    if (b.tahun !== tahunDasar || b.jenis !== "beban") continue;
    const u = bebanDasarUnit.get(b.kategori) ?? new Map<string, number>();
    u.set(b.unitId, (u.get(b.unitId) ?? 0) + b.jumlah);
    bebanDasarUnit.set(b.kategori, u);
  }
  const r = { tahunDasar, perTahun, bebanDasarUnit };
  tembolok.set(data, r);
  return r;
}

/** Laju tumbuh per kategori pendapatan. Kategori tak dikenal memakai pertumbuhan lain. */
export function lajuPendapatan(a: Asumsi, kategori: string): number {
  switch (kategori) {
    case "sppUkt":
      return (1 + a.pertumbuhanMahasiswa) * (1 + a.kenaikanTarif) - 1;
    case "kontrak":
      return a.pertumbuhanKontrak;
    case "hibah":
    case "bpptnbh":
      return a.pertumbuhanBantuan;
    default:
      return a.pertumbuhanLain;
  }
}

/** Laju inflasi per kategori beban. Kategori tak dikenal memakai inflasi barang dan jasa. */
export function lajuBeban(a: Asumsi, kategori: string): number {
  return (
    (a.inflasiBiaya as Record<string, number>)[kategori] ??
    a.inflasiBiaya.barangJasa
  );
}

const jumlahkan = (r: Record<string, number>) =>
  Object.values(r).reduce((x, v) => x + v, 0);

export function proyeksiBaseline(
  data: DataBasis,
  asumsi: Asumsi,
  sampai: number,
  tekanan: TekananBaseline = {},
): Proyeksi {
  if (data.posisi.length === 0) throw new Error("Data posisi keuangan kosong");
  const r = ringkas(data);
  const posisi = [...data.posisi]
    .sort((a, b) => (a.tanggal < b.tanggal ? -1 : 1))
    .at(-1);
  if (!posisi) throw new Error("Data posisi keuangan kosong");
  const dasar = r.perTahun.get(r.tahunDasar);
  if (!dasar) throw new Error("Data keuangan tahun dasar kosong");
  const perTahun = new Map<number, TahunBaseline>();
  for (const [tahun, t] of [...r.perTahun.entries()].sort(
    ([a], [b]) => a - b,
  )) {
    const totalPendapatan = jumlahkan(t.pendapatan);
    const totalBeban = jumlahkan(t.beban);
    perTahun.set(tahun, {
      tahun,
      asal: "Data",
      pendapatan: { ...t.pendapatan },
      beban: { ...t.beban },
      totalPendapatan,
      totalBeban,
      surplus: totalPendapatan - totalBeban,
    });
  }
  for (let tahun = r.tahunDasar + 1; tahun <= sampai; tahun++) {
    const n = tahun - r.tahunDasar;
    const pendapatan: Record<string, number> = {};
    for (const [k, v] of Object.entries(dasar.pendapatan))
      pendapatan[k] = Math.round(
        v *
          (1 + lajuPendapatan(asumsi, k)) ** n *
          (tekanan.faktorPendapatan?.[k] ?? 1),
      );
    const beban: Record<string, number> = {};
    for (const [k, v] of Object.entries(dasar.beban))
      beban[k] = Math.round(v * (1 + lajuBeban(asumsi, k)) ** n);
    const totalPendapatan = jumlahkan(pendapatan);
    const totalBeban = jumlahkan(beban);
    perTahun.set(tahun, {
      tahun,
      asal: "Proyeksi",
      pendapatan,
      beban,
      totalPendapatan,
      totalBeban,
      // Uji tekanan margin hanya boleh menurunkan surplus proyeksi.
      surplus:
        tekanan.marginSurplus == null
          ? totalPendapatan - totalBeban
          : Math.min(
              totalPendapatan - totalBeban,
              Math.round(totalPendapatan * tekanan.marginSurplus),
            ),
    });
  }
  return {
    tahunDasar: r.tahunDasar,
    posisiAwal: {
      tahun: Number(posisi.tanggal.slice(0, 4)),
      cadangan: posisi.kas + posisi.investasiJangkaPendek,
      danaAbadi: posisi.danaAbadi,
      label: posisi.label,
    },
    perTahun,
    bebanUnit(tahun, kategori, unitId) {
      const u = r.bebanDasarUnit.get(kategori);
      if (!u) return 0;
      const dasarNilai =
        unitId == null
          ? [...u.values()].reduce((a, v) => a + v, 0)
          : (u.get(unitId) ?? 0);
      return Math.round(
        dasarNilai *
          (1 + lajuBeban(asumsi, kategori)) ** (tahun - r.tahunDasar),
      );
    },
  };
}

/** Margin surplus (surplus ÷ pendapatan) tahun data tertentu, untuk uji tekanan. */
export function marginTahun(data: DataBasis, tahun: number): number {
  const t = ringkas(data).perTahun.get(tahun);
  if (!t) throw new Error(`Tidak ada data keuangan tahun ${tahun}`);
  const p = jumlahkan(t.pendapatan);
  if (p === 0) throw new Error(`Pendapatan tahun ${tahun} nol`);
  return (p - jumlahkan(t.beban)) / p;
}

const BATAS = { bawah: 0.02, atas: 0.06 };
const batasi = (v: number, bawah: number, atas: number) =>
  Math.min(atas, Math.max(bawah, v));
const persenTeks = (v: number) =>
  `${(v * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;

export interface AsumsiBawaan {
  nilai: Asumsi;
  label: "Asumsi";
  /** Penjelasan asal setiap nilai untuk "Cara angka ini dihitung". */
  jejak: Record<keyof Asumsi, string>;
}

/** Nilai bawaan dari tren 2023→2024 (atau dua tahun data terakhir), dibatasi 2–6% per tahun. */
export function asumsiBawaan(data: DataBasis): AsumsiBawaan {
  const r = ringkas(data);
  const tahun = [...r.perTahun.keys()].sort((a, b) => a - b);
  const [dari, ke] =
    r.perTahun.has(2023) && r.perTahun.has(2024)
      ? [2023, 2024]
      : [tahun.at(-2) ?? r.tahunDasar, r.tahunDasar];
  const tren = (jenis: "pendapatan" | "beban", kategori: string[]) => {
    const jumlah = (t: number) => {
      const x = r.perTahun.get(t)?.[jenis] ?? {};
      return kategori.reduce((a, k) => a + (x[k] ?? 0), 0);
    };
    const a = jumlah(dari);
    const mentah = a > 0 ? jumlah(ke) / a - 1 : 0;
    const v =
      Math.round(batasi(mentah, BATAS.bawah, BATAS.atas) * 10_000) / 10_000;
    return {
      v,
      teks: `Tren ${dari}→${ke} ${persenTeks(mentah)} per tahun (${kategori.join(", ")}), dibatasi ${persenTeks(BATAS.bawah)}–${persenTeks(BATAS.atas)}: ${persenTeks(v)}`,
    };
  };
  const kontrak = tren("pendapatan", ["kontrak"]);
  const bantuan = tren("pendapatan", ["bpptnbh", "hibah"]);
  const lain = tren("pendapatan", [
    "layananPendidikanLain",
    "rsKlinik",
    "lainnya",
    "entitasAnak",
  ]);
  const inflasi = Object.fromEntries(
    KATEGORI_BEBAN.map((k) => [k, tren("beban", [k])]),
  ) as Record<(typeof KATEGORI_BEBAN)[number], { v: number; teks: string }>;

  // Pertumbuhan mahasiswa dari dua TA terakhir, dibatasi 0–3%.
  const ta = [...new Set(data.mahasiswa.map((m) => m.tahunAkademik))].sort();
  const total = (x: string | undefined) =>
    data.mahasiswa
      .filter((m) => m.tahunAkademik === x)
      .reduce((a, m) => a + m.jumlah, 0);
  const mhsMentah =
    ta.length >= 2 ? total(ta.at(-1)) / total(ta.at(-2)) - 1 : 0;
  const pertumbuhanMahasiswa =
    Math.round(batasi(mhsMentah, 0, 0.03) * 10_000) / 10_000;

  // Kenaikan tarif S1 reguler kelompok 6 rata-rata dari dua TA terakhir, dibatasi 0–5%.
  const tarif6 = (x: string | undefined) => {
    const t = data.tarif.filter(
      (b) =>
        b.tahunAkademik === x &&
        b.jenjang === "S1" &&
        b.jalur !== "IUP" &&
        b.kelompokUkt === 6,
    );
    return t.length
      ? t.reduce((a, b) => a + b.uktPerSemester, 0) / t.length
      : 0;
  };
  const tarifMentah =
    ta.length >= 2 && tarif6(ta.at(-2)) > 0
      ? tarif6(ta.at(-1)) / tarif6(ta.at(-2)) - 1
      : 0;
  const kenaikanTarif =
    Math.round(batasi(tarifMentah, 0, 0.05) * 10_000) / 10_000;

  const nilai: Asumsi = {
    pertumbuhanMahasiswa,
    kenaikanTarif,
    inflasiBiaya: Object.fromEntries(
      KATEGORI_BEBAN.map((k) => [k, inflasi[k].v]),
    ) as Asumsi["inflasiBiaya"],
    pertumbuhanKontrak: kontrak.v,
    pertumbuhanBantuan: bantuan.v,
    pertumbuhanLain: lain.v,
    imbalHasilDanaAbadi: 0.05,
    faktorKip: 1,
    kenaikanPeminatMandiri: 0.1,
    elastisitasTarif: -0.3,
  };
  return {
    nilai,
    label: "Asumsi",
    jejak: {
      pertumbuhanMahasiswa: `Jumlah mahasiswa ${ta.at(-2) ?? "-"}→${ta.at(-1) ?? "-"} ${persenTeks(mhsMentah)}, dibatasi 0–3%: ${persenTeks(pertumbuhanMahasiswa)}`,
      kenaikanTarif: `Rata-rata tarif kelompok 6 S1 reguler ${ta.at(-2) ?? "-"}→${ta.at(-1) ?? "-"} ${persenTeks(tarifMentah)}, dibatasi 0–5%: ${persenTeks(kenaikanTarif)}`,
      inflasiBiaya: KATEGORI_BEBAN.map((k) => inflasi[k].teks).join("; "),
      pertumbuhanKontrak: kontrak.teks,
      pertumbuhanBantuan: bantuan.teks,
      pertumbuhanLain: lain.teks,
      imbalHasilDanaAbadi:
        "Asumsi awal PROMPT §7.1: 5% per tahun dari saldo awal tahun",
      faktorKip: "Sesuai data snapshot (pengali 1)",
      kenaikanPeminatMandiri:
        "Asumsi efek lanjutan: peminat Mandiri naik 10% bila UKT Rp0 (nonaktif bawaan)",
      elastisitasTarif:
        "Asumsi efek lanjutan: setiap kenaikan tarif 10% menurunkan jumlah mahasiswa 3% (nonaktif bawaan)",
    },
  };
}
