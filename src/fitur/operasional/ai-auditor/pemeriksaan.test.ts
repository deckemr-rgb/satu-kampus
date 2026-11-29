import { describe, expect, it } from "vitest";
import { laporanContoh } from "./contoh";
import { periksaLaporan } from "./pemeriksaan";

describe("pemeriksaan laporan keuangan", () => {
  it("menemukan lima jenis kejanggalan dengan bukti dan selisih yang sesuai", () => {
    const { temuan, totalBuku } = periksaLaporan(laporanContoh[0]);
    expect(totalBuku).toBe(372_000_000);
    expect(temuan.map(({ id }) => id).sort()).toEqual([
      "anggaran-barang",
      "bukti-T05",
      "ganda-T02",
      "lonjakan-perjalanan",
      "rekonsiliasi",
    ]);
    expect(temuan.find(({ id }) => id === "ganda-T02")?.baris).toEqual([
      "T02",
      "T03",
    ]);
    expect(temuan.find(({ id }) => id === "rekonsiliasi")?.selisih).toBe(
      7_000_000,
    );
    expect(temuan.find(({ id }) => id === "anggaran-barang")?.selisih).toBe(
      27_000_000,
    );
  });

  it("mengembalikan hasil bersih untuk laporan pembanding", () => {
    expect(periksaLaporan(laporanContoh[1]).temuan).toEqual([]);
  });

  it("tidak memakai nomor dokumen kosong sebagai pasangan duplikat", () => {
    const laporan = {
      ...laporanContoh[1],
      transaksi: laporanContoh[1].transaksi.map((baris) => ({
        ...baris,
        dokumen: "",
      })),
    };
    expect(
      periksaLaporan(laporan).temuan.every(({ id }) => id.startsWith("bukti-")),
    ).toBe(true);
  });
});
