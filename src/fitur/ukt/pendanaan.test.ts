import { describe, expect, it } from "vitest";
import { beban, dataKecil, pendapatan, TA } from "@/lib/simulator/contoh.uji";
import { hitungSubsidiSilang, opsiOperasional } from "./operasional";
import { hitungPendanaan, ringkasMahasiswaUkt } from "./pendanaan";

const data = dataKecil(
  [
    {
      kelompok: 3,
      jalur: "Mandiri",
      angkatan: 2026,
      jumlah: 10,
      kip: 2,
      ukt: 100,
      uktKip: 50,
      ipi: 500,
    },
    { kelompok: null, jalur: "IUP", angkatan: 2026, jumlah: 3, ukt: 300 },
    {
      prodiId: "p2",
      kelompok: null,
      jenjang: "S2",
      jalur: "IUP",
      angkatan: 2026,
      jumlah: 1,
      ukt: 250,
    },
    {
      prodiId: "p3",
      kelompok: null,
      jenjang: "SV",
      jalur: "Reguler",
      angkatan: 2026,
      jumlah: 4,
      ukt: 200,
    },
  ],
  [pendapatan(2026, "kontrak", 1000), beban(2026, "barangJasa", 800)],
);

describe("perencanaan pendanaan UKT", () => {
  it("menjumlahkan seluruh IUP sekali, menyertakan pembayaran KIP, dan mengecualikan IPI", () => {
    expect(ringkasMahasiswaUkt(data, TA)).toEqual({
      reguler: { mahasiswa: 10, ukt: 1800 },
      iup: { mahasiswa: 4, ukt: 2300 },
      lainnya: { mahasiswa: 4, ukt: 1600 },
    });
  });

  it("membandingkan opsi untuk celah pembebasan yang sama dan tidak mendanai ulang dengan UKT existing", () => {
    const hasil = hitungPendanaan(data, ["ak", "keu"], {
      indeks: 4,
      hemat: 5,
      tekan: false,
    });
    const tahun = hasil.mode.semuaAngkatan[0];
    expect(tahun).toMatchObject({
      tahun: 2027,
      celah: 1800,
      nonReguler: { mahasiswa: 8, ukt: 3900 },
      defisitAwal: Math.max(0, 1800 - tahun.saldoDasar),
    });
    expect(tahun.subsidiSilang).toEqual({
      saldo: 2100,
      untukOperasional: 2100,
    });
    expect(tahun.defisitAwal).toBeGreaterThan(0);
    expect(tahun.defisitAwal).toBe(tahun.celah - tahun.saldoDasar);
    expect(tahun.opsi).toHaveLength(5);
    for (const opsi of tahun.opsi) {
      expect(opsi.defisit).toBe(
        Math.max(0, tahun.celah - tahun.saldoDasar - opsi.tambahan),
      );
    }
    expect(tahun.opsi.some((opsi) => opsi.defisit > 0)).toBe(true);
    expect(tahun.opsi.some((opsi) => opsi.defisit === 0)).toBe(true);
  });

  it("menerapkan tekanan kontrak tanpa mengubah total UKT atau celah awal", () => {
    const dasar = { indeks: 0, hemat: 5, tekan: false };
    const awal = hitungPendanaan(data, [], dasar).mode.semuaAngkatan[0];
    const tekanan = hitungPendanaan(data, [], { ...dasar, tekan: true }).mode
      .semuaAngkatan[0];
    expect(tekanan.celah).toBe(awal.celah);
    expect(tekanan.nonReguler).toEqual(awal.nonReguler);
    expect(tekanan.defisitAwal).toBeGreaterThan(awal.defisitAwal);
  });
});

describe("subsidi silang dan opsi tambahan untuk operasi", () => {
  it("mengalokasikan sisa positif saja, termasuk saat dana impas atau kurang", () => {
    expect(hitungSubsidiSilang(367_700_000_000, 745_500_000_000)).toEqual({
      saldo: 377_800_000_000,
      untukOperasional: 377_800_000_000,
    });
    expect(hitungSubsidiSilang(5, 5)).toEqual({
      saldo: 0,
      untukOperasional: 0,
    });
    expect(hitungSubsidiSilang(7, 5)).toEqual({
      saldo: -2,
      untukOperasional: 0,
    });
  });
  it("membagi target impas tahunan dalam rupiah utuh tanpa melebihkan kebutuhan", () => {
    expect(
      opsiOperasional(7).map((opsi) => [opsi.belanja, opsi.penerimaan]),
    ).toEqual([
      [7, 0],
      [0, 7],
      [4, 3],
    ]);
    expect(opsiOperasional(0)).toEqual([]);
  });
});
