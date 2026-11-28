// Uji tekanan siap pakai (PROMPT §7.1) dan ringkasan paket. Fungsi murni.
import type { DataBasis } from "@/lib/konektor/tipe";
import { kebutuhanCadangan } from "./air-terjun";
import { marginTahun } from "./baseline";
import { hitungSkenario, type OpsiHitung } from "./skenario";
import {
  BOBOT_KEPASTIAN,
  type HasilMode,
  type HasilSkenario,
  type HasilUjiTekanan,
  KEPASTIAN,
  type Kepastian,
  MODE,
  type ModePeluncuran,
  type RingkasanMode,
  type RingkasanPaket,
  type Skenario,
  type Tekanan,
} from "./tipe";

export const TEKANAN_SIAP: Tekanan[] = [
  {
    id: "surplus-2023",
    nama: "Surplus jatuh seperti 2023",
    keterangan:
      "Surplus baseline setiap tahun proyeksi paling tinggi sebesar margin surplus 2023 (surplus ÷ pendapatan) dikali pendapatan tahun itu.",
    marginSurplusDariTahun: 2023,
  },
  {
    id: "kontrak-20",
    nama: "Pendapatan kontrak −20%",
    keterangan:
      "Pendapatan kontrak dan kerja sama tahun proyeksi turun 20%, termasuk basis tuas overhead.",
    faktorPendapatan: { kontrak: 0.8 },
  },
  {
    id: "imbal-2",
    nama: "Imbal hasil dana abadi 2%",
    keterangan:
      "Imbal hasil dana abadi 2% per tahun, termasuk tahun sebelum horizon.",
    imbalHasilDanaAbadi: 0.02,
  },
  {
    id: "bantuan-15",
    nama: "Bantuan pemerintah −15%",
    keterangan: "BPPTNBH dan hibah tahun proyeksi turun 15%.",
    faktorPendapatan: { bpptnbh: 0.85, hibah: 0.85 },
  },
  {
    id: "sumbangan-25",
    nama: "Sumbangan hanya 25% target",
    keterangan: "Tuas sumbangan hanya menghasilkan 25% dari target tahunan.",
    faktorSumbangan: 0.25,
  },
];

function ringkasMode(m: HasilMode): RingkasanMode {
  const tahunDefisit = m.perTahun
    .filter((t) => t.surplusAkhir.nilai < 0)
    .map((t) => t.tahun);
  let terendah = {
    nilai: Number.POSITIVE_INFINITY,
    tahun: m.perTahun[0]?.tahun ?? 0,
  };
  const porsiRupiah: Record<Kepastian, number> = {
    tinggi: 0,
    sedang: 0,
    rendah: 0,
  };
  let totalCelah = 0;
  let totalSisaCelah = 0;
  for (const t of m.perTahun) {
    if (t.cadangan.nilai < terendah.nilai)
      terendah = { nilai: t.cadangan.nilai, tahun: t.tahun };
    totalCelah += t.celah.nilai;
    totalSisaCelah += t.sisaCelah.nilai;
    for (const k of t.kontribusi) porsiRupiah[k.kepastian] += k.nilai.nilai;
  }
  const dipakai = KEPASTIAN.reduce((a, k) => a + porsiRupiah[k], 0);
  const porsi = Object.fromEntries(
    KEPASTIAN.map((k) => [k, dipakai === 0 ? 0 : porsiRupiah[k] / dipakai]),
  ) as Record<Kepastian, number>;
  return {
    tahunRp0Penuh:
      m.perTahun.find((t) => t.persenRp0.nilai === 1)?.tahun ?? null,
    tahunDefisit,
    tahunDefisitPertama: tahunDefisit[0] ?? null,
    cadanganTerendah: terendah,
    kebutuhanCadanganTambahan: kebutuhanCadangan(
      m.perTahun.map((t) => t.cadangan.nilai),
    ),
    totalCelah,
    totalSisaCelah,
    kepastian: {
      skor: KEPASTIAN.reduce((a, k) => a + porsi[k] * BOBOT_KEPASTIAN[k], 0),
      porsi,
    },
  };
}

/** Ringkasan siap banding. Tidak memberi peringkat atau label "terbaik". */
export function ringkasPaket(hasil: HasilSkenario): RingkasanPaket {
  const perMode = {} as Record<ModePeluncuran, RingkasanMode>;
  for (const mode of MODE) perMode[mode] = ringkasMode(hasil.perMode[mode]);
  return { skenarioId: hasil.skenarioId, nama: hasil.nama, perMode };
}

export function ujiTekanan(
  data: DataBasis,
  skenario: Skenario,
  tekanan: Tekanan,
  opsi: Omit<OpsiHitung, "tekanan"> = {},
): HasilUjiTekanan {
  const hasil = hitungSkenario(data, skenario, {
    ...opsi,
    tekanan: {
      faktorPendapatan: tekanan.faktorPendapatan,
      imbalHasilDanaAbadi: tekanan.imbalHasilDanaAbadi,
      faktorSumbangan: tekanan.faktorSumbangan,
      marginSurplus:
        tekanan.marginSurplusDariTahun == null
          ? undefined
          : marginTahun(data, tekanan.marginSurplusDariTahun),
    },
  });
  const r = ringkasPaket(hasil);
  const perMode = {} as HasilUjiTekanan["perMode"];
  for (const mode of MODE) {
    const { tahunDefisitPertama, kebutuhanCadanganTambahan, cadanganTerendah } =
      r.perMode[mode];
    perMode[mode] = {
      tahunDefisitPertama,
      kebutuhanCadanganTambahan,
      cadanganTerendah,
    };
  }
  return {
    tekanan: {
      id: tekanan.id,
      nama: tekanan.nama,
      keterangan: tekanan.keterangan,
    },
    hasil,
    perMode,
  };
}
