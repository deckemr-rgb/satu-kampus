// Proyeksi baseline tanpa kebijakan (SPEC.md langkah 1) dan asumsi bawaan.
import { describe, expect, it } from "vitest";
import { bangkitDataset } from "@/data/seed";
import { asumsiBawaan, proyeksiBaseline } from "./baseline";
import { ASUMSI_NOL, beban, dataKecil, pendapatan } from "./contoh.uji";

const data = dataKecil(
  [],
  [
    pendapatan(2025, "sppUkt", 900),
    pendapatan(2026, "sppUkt", 1_000),
    pendapatan(2026, "kontrak", 200),
    pendapatan(2026, "bpptnbh", 100),
    beban(2026, "personil", 800),
    beban(2026, "barangJasa", 400),
  ],
  { tahun: 2025, kas: 50, danaAbadi: 300 },
);

describe("proyeksiBaseline", () => {
  it("tahun dasar memakai data; tahun berikutnya tumbuh per kategori, dibulatkan per kategori", () => {
    const p = proyeksiBaseline(
      data,
      {
        ...ASUMSI_NOL,
        pertumbuhanMahasiswa: 0.02,
        kenaikanTarif: 0.03,
        pertumbuhanKontrak: 0.1,
        pertumbuhanBantuan: -0.05,
        inflasiBiaya: { ...ASUMSI_NOL.inflasiBiaya, personil: 0.05 },
      },
      2028,
    );
    expect(p.tahunDasar).toBe(2026);
    const t26 = p.perTahun.get(2026);
    expect(t26?.surplus).toBe(100);
    const t27 = p.perTahun.get(2027);
    // sppUkt 1000 × 1,02 × 1,03 = 1050,6 → 1051; kontrak 220; bpptnbh 95.
    expect(t27?.pendapatan).toEqual({
      sppUkt: 1051,
      kontrak: 220,
      bpptnbh: 95,
    });
    expect(t27?.beban).toEqual({ personil: 840, barangJasa: 400 });
    expect(t27?.surplus).toBe(1051 + 220 + 95 - 840 - 400);
    // 2028: kontrak 200 × 1,1² = 242.
    expect(p.perTahun.get(2028)?.pendapatan.kontrak).toBe(242);
  });

  it("posisi awal dari tanggal tutup buku terakhir", () => {
    const p = proyeksiBaseline(data, ASUMSI_NOL, 2027);
    expect(p.posisiAwal).toMatchObject({
      tahun: 2025,
      cadangan: 50,
      danaAbadi: 300,
    });
  });

  it("tekanan pendapatan dan margin surplus diterapkan hanya pada tahun proyeksi", () => {
    const p = proyeksiBaseline(data, ASUMSI_NOL, 2027, {
      faktorPendapatan: { kontrak: 0.8 },
    });
    expect(p.perTahun.get(2026)?.pendapatan.kontrak).toBe(200);
    expect(p.perTahun.get(2027)?.pendapatan.kontrak).toBe(160);
    const m = proyeksiBaseline(data, ASUMSI_NOL, 2027, {
      marginSurplus: -0.01,
    });
    // 1300 × −1% = −13.
    expect(m.perTahun.get(2027)?.surplus).toBe(-13);
    expect(m.perTahun.get(2026)?.surplus).toBe(100);
  });

  it("margin tekanan hanya menurunkan surplus, tidak pernah menaikkannya", () => {
    const rugi = dataKecil(
      [],
      [pendapatan(2026, "sppUkt", 1_000), beban(2026, "personil", 1_050)],
      { tahun: 2025, kas: 0, danaAbadi: 0 },
    );
    const p = proyeksiBaseline(rugi, ASUMSI_NOL, 2027, { marginSurplus: 0.01 });
    // Proyeksi −50 lebih buruk dari margin 1% (+10), jadi tetap −50.
    expect(p.perTahun.get(2027)?.surplus).toBe(-50);
  });

  it("menolak data tanpa keuangan atau posisi", () => {
    expect(() =>
      proyeksiBaseline({ ...data, keuangan: [] }, ASUMSI_NOL, 2027),
    ).toThrow(/keuangan/);
    expect(() =>
      proyeksiBaseline({ ...data, posisi: [] }, ASUMSI_NOL, 2027),
    ).toThrow(/posisi/);
  });
});

describe("asumsiBawaan", () => {
  it("dari tren 2023→2024 data seed, dibatasi wajar", () => {
    const a = asumsiBawaan(bangkitDataset());
    const laju = [
      a.nilai.pertumbuhanKontrak,
      a.nilai.pertumbuhanBantuan,
      a.nilai.pertumbuhanLain,
      ...Object.values(a.nilai.inflasiBiaya),
    ];
    for (const v of laju) {
      expect(v).toBeGreaterThanOrEqual(0.02);
      expect(v).toBeLessThanOrEqual(0.06);
    }
    expect(a.nilai.pertumbuhanMahasiswa).toBeGreaterThanOrEqual(0);
    expect(a.nilai.pertumbuhanMahasiswa).toBeLessThanOrEqual(0.03);
    expect(a.nilai.imbalHasilDanaAbadi).toBe(0.05);
    expect(a.nilai.faktorKip).toBe(1);
    expect(a.label).toBe("Asumsi");
    expect(a.jejak.pertumbuhanKontrak).toMatch(/2023/);
  });
});
