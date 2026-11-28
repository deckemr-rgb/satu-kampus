// Uji tekanan dan ringkasan paket dari data kecil yang dihitung tangan.
import { describe, expect, it } from "vitest";
import {
  hitungSkenario,
  ringkasPaket,
  TEKANAN_SIAP,
  ujiTekanan,
} from "@/lib/simulator";
import { beban, dataKecil, pendapatan, skenarioKecil } from "./contoh.uji";

// Celah 20 per tahun. Pendapatan 2026: 700 (kontrak 100, BPPTNBH 100); beban 690.
// 2023: pendapatan 400, beban 404 (margin −1%). Cadangan awal 5, dana abadi 100.
const data = dataKecil(
  [{ kelompok: 6, angkatan: 2026, jumlah: 1, ukt: 10 }],
  [
    pendapatan(2023, "sppUkt", 400),
    beban(2023, "barangJasa", 404),
    pendapatan(2026, "sppUkt", 500),
    pendapatan(2026, "kontrak", 100),
    pendapatan(2026, "bpptnbh", 100),
    beban(2026, "barangJasa", 690),
  ],
  { tahun: 2026, kas: 5, danaAbadi: 100 },
);
const skenario = skenarioKecil({
  horizon: { dari: 2027, sampai: 2028 },
  tuas: [
    { id: "overhead", persen: 0.1 },
    { id: "sumbangan", target: 8, pertumbuhan: 0 },
    { id: "danaAbadi", setoran: 0 },
  ],
});
const tekanan = (id: string) => {
  const t = TEKANAN_SIAP.find((x) => x.id === id);
  if (!t) throw new Error(id);
  return ujiTekanan(data, skenario, t);
};

describe("TEKANAN_SIAP", () => {
  it("lima uji tekanan siap pakai", () => {
    expect(TEKANAN_SIAP.map((t) => t.id)).toEqual([
      "surplus-2023",
      "kontrak-20",
      "imbal-2",
      "bantuan-15",
      "sumbangan-25",
    ]);
  });

  it("tanpa tekanan: tidak ada defisit, kebutuhan cadangan 0", () => {
    const h = hitungSkenario(data, skenario);
    const s = h.perMode.semuaAngkatan.perTahun;
    expect(s.map((t) => t.surplusAkhir.nilai)).toEqual([10, 10]);
    expect(s.map((t) => t.cadangan.nilai)).toEqual([15, 25]);
  });

  it("surplus jatuh seperti 2023: baseline −7, defisit pertama 2027, kebutuhan 9", () => {
    const r = tekanan("surplus-2023");
    const s = r.hasil.perMode.semuaAngkatan.perTahun;
    expect(s.map((t) => t.surplusBaseline.nilai)).toEqual([-7, -7]);
    expect(s.map((t) => t.cadangan.nilai)).toEqual([-2, -9]);
    expect(r.perMode.semuaAngkatan).toMatchObject({
      tahunDefisitPertama: 2027,
      kebutuhanCadanganTambahan: 9,
    });
  });

  it("kontrak −20%: overhead turun ke 8, defisit pertama 2027, kebutuhan 15", () => {
    const r = tekanan("kontrak-20");
    const t = r.hasil.perMode.semuaAngkatan.perTahun[0];
    expect(
      t.kontribusi.find((k) => k.tuasId === "overhead")?.kapasitas.nilai,
    ).toBe(8);
    expect(t.surplusBaseline.nilai).toBe(-10);
    expect(r.perMode.semuaAngkatan).toMatchObject({
      tahunDefisitPertama: 2027,
      kebutuhanCadanganTambahan: 15,
    });
  });

  it("imbal hasil 2%: hasil 2, tidak ada defisit", () => {
    const r = tekanan("imbal-2");
    const t = r.hasil.perMode.semuaAngkatan.perTahun[0];
    expect(t.imbalHasil.nilai).toBe(2);
    expect(t.imbalHasilDipakai.nilai).toBe(2);
    expect(r.perMode.semuaAngkatan).toMatchObject({
      tahunDefisitPertama: null,
      kebutuhanCadanganTambahan: 0,
    });
  });

  it("bantuan pemerintah −15%: baseline −5, cadangan 0 lalu −5, kebutuhan 5", () => {
    const r = tekanan("bantuan-15");
    const s = r.hasil.perMode.semuaAngkatan.perTahun;
    expect(s.map((t) => t.surplusBaseline.nilai)).toEqual([-5, -5]);
    expect(s.map((t) => t.cadangan.nilai)).toEqual([0, -5]);
    expect(r.perMode.semuaAngkatan).toMatchObject({
      tahunDefisitPertama: 2027,
      kebutuhanCadanganTambahan: 5,
    });
  });

  it("sumbangan 25% dari target: sumbangan 2, hasil dana abadi dipakai penuh, tanpa defisit", () => {
    const r = tekanan("sumbangan-25");
    const t = r.hasil.perMode.semuaAngkatan.perTahun[0];
    expect(
      t.kontribusi.find((k) => k.tuasId === "sumbangan")?.nilai.nilai,
    ).toBe(2);
    expect(t.imbalHasilDipakai.nilai).toBe(5);
    expect(t.surplusAkhir.nilai).toBe(7);
    expect(r.perMode.semuaAngkatan.tahunDefisitPertama).toBeNull();
  });
});

describe("ringkasPaket", () => {
  it("tahun Rp0 penuh, tahun defisit, cadangan terendah, dan kepastian berbobot rupiah", () => {
    const r = ringkasPaket(hitungSkenario(data, skenario));
    for (const mode of ["semuaAngkatan", "angkatanBaru"] as const) {
      expect(r.perMode[mode]).toMatchObject({
        tahunRp0Penuh: 2027,
        tahunDefisit: [],
        cadanganTerendah: { nilai: 15, tahun: 2027 },
        kebutuhanCadanganTambahan: 0,
      });
    }
    // Per tahun: overhead 10 (sedang), sumbangan 8 (rendah), dana abadi 2 (sedang).
    expect(r.perMode.semuaAngkatan.kepastian.porsi).toEqual({
      tinggi: 0,
      sedang: 0.6,
      rendah: 0.4,
    });
    expect(r.perMode.semuaAngkatan.kepastian.skor).toBeCloseTo(0.3, 10);
  });

  it("tahun Rp0 penuh angkatan baru tertunda sampai angkatan terlama masuk bebas", () => {
    const empat = dataKecil(
      [2023, 2024, 2025, 2026].map((angkatan) => ({
        kelompok: 6 as const,
        angkatan,
        jumlah: 1,
        ukt: 10,
      })),
      [pendapatan(2026, "sppUkt", 100), beban(2026, "barangJasa", 100)],
    );
    const r = ringkasPaket(hitungSkenario(empat, skenarioKecil()));
    expect(r.perMode.semuaAngkatan.tahunRp0Penuh).toBe(2027);
    expect(r.perMode.angkatanBaru.tahunRp0Penuh).toBe(2030);
    const pendek = ringkasPaket(
      hitungSkenario(
        empat,
        skenarioKecil({ horizon: { dari: 2027, sampai: 2029 } }),
      ),
    );
    expect(pendek.perMode.angkatanBaru.tahunRp0Penuh).toBeNull();
    expect(pendek.perMode.semuaAngkatan.tahunDefisit).toEqual([
      2027, 2028, 2029,
    ]);
  });
});
