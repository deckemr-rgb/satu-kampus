import { rupiah } from "@/lib/format";

export type Pos = "barang" | "perjalanan" | "layanan";
export const namaPos: Record<Pos, string> = {
  barang: "Peralatan dan perlengkapan",
  perjalanan: "Perjalanan dinas",
  layanan: "Layanan operasional",
};

export type Transaksi = {
  id: string;
  pos: Pos;
  uraian: string;
  dokumen: string;
  nilai: number;
  adaBukti: boolean;
};

export type LaporanAudit = {
  id: string;
  nama: string;
  periode: string;
  totalDilaporkan: number;
  anggaran: Record<Pos, number>;
  riwayatPerjalanan: [number, number, number];
  transaksi: Transaksi[];
};

export type Temuan = {
  id: string;
  prioritas: "Tinggi" | "Sedang";
  judul: string;
  bukti: string;
  tindakLanjut: string;
  baris: string[];
  selisih?: number;
};

export function periksaLaporan(laporan: LaporanAudit) {
  const { transaksi } = laporan;
  const temuan: Temuan[] = [];
  const dokumen = new Map<string, Transaksi[]>();
  const totalBuku = transaksi.reduce((total, baris) => total + baris.nilai, 0);

  for (const baris of transaksi) {
    const nomor = baris.dokumen.trim().toUpperCase();
    if (!nomor || !baris.adaBukti) {
      temuan.push({
        id: `bukti-${baris.id}`,
        prioritas: "Sedang",
        judul: "Bukti transaksi belum lengkap",
        bukti: `${baris.uraian} senilai ${rupiah(baris.nilai)} ${nomor ? "belum memiliki lampiran bukti" : "belum memiliki nomor dokumen"}.`,
        tindakLanjut:
          "Cocokkan bukti dan nomor dokumen dengan catatan pembayaran.",
        baris: [baris.id],
      });
    }
    if (!nomor) continue;
    const kunci = `${nomor}|${baris.nilai}`;
    const kelompok = dokumen.get(kunci) ?? [];
    kelompok.push(baris);
    dokumen.set(kunci, kelompok);
  }

  for (const kelompok of dokumen.values()) {
    if (kelompok.length < 2) continue;
    const [pertama] = kelompok;
    temuan.push({
      id: `ganda-${pertama.id}`,
      prioritas: "Tinggi",
      judul: "Indikasi transaksi ganda",
      bukti: `Nomor ${pertama.dokumen} dan nominal ${rupiah(pertama.nilai)} muncul pada ${kelompok.length} baris.`,
      tindakLanjut:
        "Cocokkan faktur dan mutasi bank. Balikkan entri tambahan jika hanya tercatat ganda. Jika pembayaran juga ganda, telusuri pengembalian sesuai bukti.",
      baris: kelompok.map(({ id }) => id),
    });
  }

  for (const pos of Object.keys(namaPos) as Pos[]) {
    const barisPos = transaksi.filter((baris) => baris.pos === pos);
    const realisasi = barisPos.reduce((total, baris) => total + baris.nilai, 0);
    const pagu = laporan.anggaran[pos];
    if (realisasi > pagu) {
      temuan.push({
        id: `anggaran-${pos}`,
        prioritas: "Tinggi",
        judul: "Realisasi melebihi anggaran",
        bukti: `${namaPos[pos]} tercatat ${rupiah(realisasi)} dengan pagu ${rupiah(pagu)}.`,
        tindakLanjut:
          "Periksa revisi pagu serta transaksi yang membentuk realisasi.",
        baris: barisPos.map(({ id }) => id),
        selisih: realisasi - pagu,
      });
    }

    if (pos === "perjalanan") {
      const median = [...laporan.riwayatPerjalanan].sort((a, b) => a - b)[1];
      if (median > 0 && realisasi >= 2 * median) {
        temuan.push({
          id: "lonjakan-perjalanan",
          prioritas: "Sedang",
          judul: "Lonjakan belanja perjalanan dinas",
          bukti: `Realisasi ${rupiah(realisasi)} mencapai setidaknya dua kali median tiga bulan sebelumnya, yaitu ${rupiah(median)}.`,
          tindakLanjut:
            "Cocokkan kenaikan dengan agenda kegiatan dan surat tugas periode berjalan.",
          baris: barisPos.map(({ id }) => id),
          selisih: realisasi - median,
        });
      }
    }
  }

  if (totalBuku !== laporan.totalDilaporkan) {
    temuan.push({
      id: "rekonsiliasi",
      prioritas: "Tinggi",
      judul: "Total laporan berbeda dari buku transaksi",
      bukti: `Total laporan ${rupiah(laporan.totalDilaporkan)} dan jumlah transaksi ${rupiah(totalBuku)}.`,
      tindakLanjut: `Berdasarkan buku saat ini, total rekap menjadi ${rupiah(totalBuku)}. Hitung ulang jika jurnal dikoreksi.`,
      baris: [],
      selisih: Math.abs(totalBuku - laporan.totalDilaporkan),
    });
  }

  return {
    totalBuku,
    temuan: temuan
      .sort(
        (a, b) =>
          Number(b.prioritas === "Tinggi") - Number(a.prioritas === "Tinggi"),
      )
      .map((item, i) => ({
        ...item,
        kode: `A${String(i + 1).padStart(2, "0")}`,
      })),
  };
}
