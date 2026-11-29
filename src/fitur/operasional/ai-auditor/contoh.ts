import type { LaporanAudit, Pos, Transaksi } from "./pemeriksaan";

const juta = 1_000_000;

function transaksi(
  id: string,
  pos: Pos,
  uraian: string,
  dokumen: string,
  nilaiJuta: number,
  adaBukti = true,
): Transaksi {
  return { id, pos, uraian, dokumen, nilai: nilaiJuta * juta, adaBukti };
}

export const laporanContoh: LaporanAudit[] = [
  {
    id: "oktober",
    nama: "Laporan belanja Oktober",
    periode: "Oktober 2026",
    totalDilaporkan: 365 * juta,
    anggaran: {
      barang: 135 * juta,
      perjalanan: 100 * juta,
      layanan: 150 * juta,
    },
    riwayatPerjalanan: [30 * juta, 35 * juta, 42 * juta],
    transaksi: [
      transaksi(
        "T01",
        "barang",
        "Pengadaan peralatan ruang kerja",
        "INV-101",
        90,
      ),
      transaksi("T02", "barang", "Perlengkapan jaringan", "INV-102", 36),
      transaksi("T03", "barang", "Perlengkapan jaringan", "INV-102", 36),
      transaksi(
        "T04",
        "perjalanan",
        "Kunjungan koordinasi regional",
        "SPD-103",
        64,
      ),
      transaksi(
        "T05",
        "perjalanan",
        "Kunjungan lapangan",
        "SPD-104",
        24,
        false,
      ),
      transaksi("T06", "layanan", "Pemeliharaan fasilitas", "INV-105", 52),
      transaksi("T07", "layanan", "Layanan kebersihan", "INV-106", 38),
      transaksi("T08", "layanan", "Pemeliharaan sistem", "INV-107", 32),
    ],
  },
  {
    id: "september",
    nama: "Laporan belanja September",
    periode: "September 2026",
    totalDilaporkan: 197 * juta,
    anggaran: {
      barang: 110 * juta,
      perjalanan: 85 * juta,
      layanan: 115 * juta,
    },
    riwayatPerjalanan: [33 * juta, 30 * juta, 35 * juta],
    transaksi: [
      transaksi("T01", "barang", "Peralatan ruang kerja", "INV-091", 75),
      transaksi("T02", "perjalanan", "Kunjungan koordinasi", "SPD-092", 24),
      transaksi("T03", "perjalanan", "Survei layanan", "SPD-093", 18),
      transaksi("T04", "layanan", "Pemeliharaan fasilitas", "INV-094", 48),
      transaksi("T05", "layanan", "Layanan kebersihan", "INV-095", 32),
    ],
  },
];
