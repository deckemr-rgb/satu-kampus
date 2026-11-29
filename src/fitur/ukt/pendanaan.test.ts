import { describe, expect, it } from "vitest";
import { beban, dataKecil, pendapatan, TA } from "@/lib/simulator/contoh.uji";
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
    expect(tahun.defisitAwal).toBeGreaterThan(0);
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
