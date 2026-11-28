// Celah UKT Rp0 (SPEC.md langkah 2 dan 6) dari kasus hitung tangan.
import { describe, expect, it } from "vitest";
import { bangkitDataset } from "@/data/seed";
import { pendapatanUktTahunan, s1Reguler } from "@/lib/agregat";
import { type BucketCelah, celahDariBucket, hitungCelah } from "./celah";
import { ASUMSI_NOL, dataKecil, skenarioKecil } from "./contoh.uji";

// Baris A: 10 mahasiswa SNBT angkatan 2025, 2 KIP, tarif 5, tarif KIP 3.
// Baris B: 1 mahasiswa baru Mandiri angkatan 2026 dengan IPI 7 dan UKT 0.
const dataKipIpi = dataKecil([
  { kelompok: 6, angkatan: 2025, jumlah: 10, kip: 2, ukt: 5, uktKip: 3 },
  { jalur: "Mandiri", kelompok: 6, angkatan: 2026, jumlah: 1, ukt: 0, ipi: 7 },
]);

describe("hitungCelah · KIP dan IPI", () => {
  it("celah 92 dan KIP termasuk celah", () => {
    const r = hitungCelah(dataKipIpi, skenarioKecil(), "semuaAngkatan", 2027);
    expect(r.total.nilai).toBe(92);
    expect(r.kip).toBe(12);
    expect(r.ukt).toBe(80);
    expect(r.ipi).toBe(0);
  });

  it("celah 99 saat IPI ikut dihapus (IPI Mandiri tahun itu)", () => {
    const r = hitungCelah(
      dataKipIpi,
      skenarioKecil({ hapusIpi: true }),
      "semuaAngkatan",
      2027,
    );
    expect(r.total.nilai).toBe(99);
    expect(r.ipi).toBe(7);
  });

  it("bila bayaran KIP tidak dihentikan, porsi KIP keluar dari celah", () => {
    const r = hitungCelah(
      dataKipIpi,
      skenarioKecil({ kipDihentikan: false }),
      "semuaAngkatan",
      2027,
    );
    expect(r.total.nilai).toBe(80);
  });

  it("mode angkatan baru hanya membebaskan angkatan yang masuk sejak tahun mulai", () => {
    const r = hitungCelah(
      dataKipIpi,
      skenarioKecil({ hapusIpi: true }),
      "angkatanBaru",
      2027,
    );
    // Hanya baris B (masuk 2027 dalam proyeksi) yang bebas: UKT 0, IPI 7.
    expect(r.total.nilai).toBe(7);
  });

  it("kelompok yang belum mulai tidak masuk celah", () => {
    const r = hitungCelah(
      dataKipIpi,
      skenarioKecil({ tahunMulai: { 3: 2027, 4: 2027, 5: 2027, 6: 2029 } }),
      "semuaAngkatan",
      2028,
    );
    expect(r.total.nilai).toBe(0);
  });

  it("jejak memuat rumus dan input", () => {
    const r = hitungCelah(dataKipIpi, skenarioKecil(), "semuaAngkatan", 2027);
    expect(r.total.label).toBe("Simulasi");
    expect(r.total.jejak.rumus).toMatch(/KIP/);
    expect(r.total.jejak.input).toMatchObject({ ukt: 80, kip: 12, ipi: 0 });
  });
});

describe("celah per angkatan (empat kohor identik)", () => {
  const bucket: BucketCelah[] = [0, 1, 2, 3].map((tingkat) => ({
    prodiId: "p1",
    unitId: "f1",
    kelompok: 6,
    tingkat,
    mandiri: false,
    jumlah: 1,
    umum: 25,
    kip: 0,
    ipi: 0,
  }));
  const kebijakan = {
    tahunMulai: { 3: 2027, 4: 2027, 5: 2027, 6: 2027 },
    hapusIpi: false,
    kipDihentikan: true,
    kenaikanMandiri: null,
  } as const;

  it("semua angkatan 100 tiap tahun, angkatan baru 25, 50, 75, 100", () => {
    const tahun = [2027, 2028, 2029, 2030];
    const semua = tahun.map(
      (t) => celahDariBucket(bucket, kebijakan, "semuaAngkatan", t).total,
    );
    const baru = tahun.map(
      (t) => celahDariBucket(bucket, kebijakan, "angkatanBaru", t).total,
    );
    expect(semua).toEqual([100, 100, 100, 100]);
    expect(baru).toEqual([25, 50, 75, 100]);
  });

  it("persen Rp0 mengikuti jumlah mahasiswa yang bebas", () => {
    const baru = [2027, 2028, 2029, 2030].map(
      (t) => celahDariBucket(bucket, kebijakan, "angkatanBaru", t).persenRp0,
    );
    expect(baru).toEqual([0.25, 0.5, 0.75, 1]);
  });

  it("efek lanjutan Mandiri menaikkan celah angkatan Mandiri yang masuk setelah bebas", () => {
    const mandiri = bucket.map((b) => ({ ...b, mandiri: true }));
    const r = celahDariBucket(
      mandiri,
      { ...kebijakan, kenaikanMandiri: 0.1 },
      "semuaAngkatan",
      2027,
    );
    // Hanya tingkat 0 (angkatan 2027) yang masuk setelah bebas: 25 × 1,1 = 27,5.
    expect(r.total).toBe(25 * 3 + 27.5);
  });
});

describe("hitungCelah · kelompok 1–2 dan penelusuran", () => {
  const data = dataKecil([
    { kelompok: 1, angkatan: 2025, jumlah: 8, kip: 3, ukt: 0, uktKip: 4 },
    { kelompok: 3, angkatan: 2025, jumlah: 5, ukt: 4 },
    {
      prodiId: "p2",
      unitId: "f2",
      kelompok: 6,
      angkatan: 2024,
      jumlah: 2,
      ukt: 16,
    },
    { jalur: "IUP", kelompok: null, angkatan: 2025, jumlah: 9, ukt: 100 },
  ]);

  it("bayaran KIP kelompok 1–2 masuk celah sejak langkah pertama dimulai; IUP tidak termasuk", () => {
    const s = skenarioKecil({
      tahunMulai: { 3: 2028, 4: 2029, 5: 2029, 6: 2030 },
    });
    expect(hitungCelah(data, s, "semuaAngkatan", 2027).total.nilai).toBe(0);
    // 2028: KIP kelompok 1 (2 × 3 × 4 = 24) + kelompok 3 (2 × 5 × 4 = 40).
    expect(hitungCelah(data, s, "semuaAngkatan", 2028).total.nilai).toBe(64);
    // 2030: + kelompok 6 prodi p2 (2 × 2 × 16 = 64).
    const r = hitungCelah(data, s, "semuaAngkatan", 2030);
    expect(r.total.nilai).toBe(128);
    expect(r.perKelompok).toEqual({ 1: 24, 2: 0, 3: 40, 4: 0, 5: 0, 6: 64 });
    expect(r.perProdi).toEqual([
      { prodiId: "p1", unitId: "f1", nilai: 64 },
      { prodiId: "p2", unitId: "f2", nilai: 64 },
    ]);
    expect(r.perUnit).toEqual([
      { unitId: "f1", nilai: 64 },
      { unitId: "f2", nilai: 64 },
    ]);
  });

  it("mahasiswa kelompok 1–2 sudah Rp0 secara pribadi", () => {
    const s = skenarioKecil({
      tahunMulai: { 3: 2031, 4: 2031, 5: 2031, 6: 2031 },
    });
    const r = hitungCelah(data, s, "semuaAngkatan", 2027);
    expect(r.mahasiswa).toEqual({ total: 15, rp0: 8 });
  });

  it("pertumbuhan mahasiswa dan tarif diterapkan dari tahun akademik dasar", () => {
    const s = skenarioKecil({
      asumsi: { ...ASUMSI_NOL, pertumbuhanMahasiswa: 0.1, kenaikanTarif: 0.1 },
    });
    // TA dasar 2026; 2028 berarti dua tahun: 128 × 1,21² = 187,4048 → 187.
    expect(hitungCelah(data, s, "semuaAngkatan", 2028).total.nilai).toBe(187);
  });
});

describe("hitungCelah · data seed penuh", () => {
  it("semua kelompok bebas, tanpa pertumbuhan = pendapatan UKT S1 reguler TA dasar", () => {
    const data = bangkitDataset();
    const ta = [...new Set(data.mahasiswa.map((m) => m.tahunAkademik))]
      .sort()
      .at(-1) as string;
    const dasar = Number(ta.slice(0, 4));
    const s = skenarioKecil({
      tahunMulai: { 3: dasar, 4: dasar, 5: dasar, 6: dasar },
    });
    const r = hitungCelah(data, s, "semuaAngkatan", dasar);
    const acuan = pendapatanUktTahunan(
      data.mahasiswa.filter((m) => m.tahunAkademik === ta),
      data.tarif,
      s1Reguler,
    );
    expect(r.total.nilai).toBe(acuan);
    expect(r.perProdi.reduce((a, p) => a + p.nilai, 0)).toBe(acuan);
    expect(r.persenRp0).toBe(1);
  });
});
