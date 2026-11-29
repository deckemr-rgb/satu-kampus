import { describe, expect, it } from "vitest";
import type { BarisMahasiswa, BarisTarif } from "@/lib/konektor/tipe";
import { kelompokTarif, susunSebaranUKT } from "./sebaran";

const s1: BarisMahasiswa = {
  tahunAkademik: "2025/2026",
  unitId: "teknik",
  prodiId: "ars",
  jenjang: "S1",
  jalur: "Mandiri",
  kelompokUkt: 1,
  angkatan: 2025,
  jumlah: 10,
  jumlahKip: 3,
};
const tarif = (
  m: BarisMahasiswa,
  uktPerSemester: number,
  label: BarisTarif["label"] = "Resmi",
): BarisTarif => ({
  tahunAkademik: m.tahunAkademik,
  prodiId: m.prodiId,
  jenjang: m.jenjang,
  jalur: m.jalur,
  kelompokUkt: m.kelompokUkt,
  uktPerSemester,
  uktKipPerSemester: 5_000_000,
  bkt: null,
  ipi: 30_000_000,
  label,
});

describe("peta sebaran UKT", () => {
  it("memisahkan Rp0 dan menempatkan batas tarif tepat satu kali", () => {
    expect(
      [
        0, 1, 2_500_000, 2_500_001, 5_000_000, 10_000_000, 15_000_000,
        25_000_000, 25_000_001,
      ].map(kelompokTarif),
    ).toEqual([0, 1, 1, 2, 2, 3, 4, 5, 6]);
  });

  it("menghitung mahasiswa satu kali menurut tarif kelompok, jenjang, jalur, dan TA", () => {
    const iup: BarisMahasiswa = {
      ...s1,
      jalur: "IUP",
      kelompokUkt: null,
      jumlah: 4,
      jumlahKip: 0,
    };
    const s2: BarisMahasiswa = {
      ...iup,
      prodiId: "m-ars",
      jenjang: "S2",
      jalur: "Reguler",
      jumlah: 7,
    };
    const d4: BarisMahasiswa = {
      ...s1,
      jenjang: "SV",
      jalur: "SNBP",
      prodiId: "d4",
      unitId: "sv",
      jumlah: 6,
      jumlahKip: 0,
    };
    const belumAda: BarisMahasiswa = { ...s1, kelompokUkt: 2, jumlah: 5 };
    const tahunLalu = {
      ...s1,
      tahunAkademik: "2024/2025",
      angkatan: 2024,
      jumlah: 5,
    };
    const lainUnit = { ...s1, unitId: "unit-rs", prodiId: "rs", jumlah: 66 };
    const [baru, lama] = susunSebaranUKT(
      [s1, iup, s2, d4, belumAda, tahunLalu, lainUnit],
      [
        tarif(s1, 0),
        tarif(iup, 25_000_001, "Estimasi"),
        tarif(s2, 5_000_000),
        tarif(d4, 0),
        tarif(tahunLalu, 2_500_000),
      ],
      [
        { id: "teknik", nama: "Teknik", kode: "FT" },
        { id: "sv", nama: "Sekolah Vokasi", kode: "SV" },
        { id: "hukum", nama: "Hukum", kode: "FH" },
      ],
      "Resmi",
    );
    expect(baru.tahun).toBe("2025/2026");
    expect(baru.label).toBe("Estimasi");
    expect(baru.unit[0].sel[0]).toEqual({ reguler: 10, lain: 0 });
    expect(baru.unit[0].sel[2]).toEqual({ reguler: 0, lain: 7 });
    expect(baru.unit[0].sel[6]).toEqual({ reguler: 0, lain: 4 });
    expect(baru.unit[0].tanpaTarif).toEqual({ reguler: 5, lain: 0 });
    expect(baru.unit[1].sel[0]).toEqual({ reguler: 0, lain: 6 });
    expect(baru.unit[2].ada).toBe(false);
    expect(baru.unit[0].total).toEqual({ reguler: 10, lain: 11 });
    expect(lama.unit[0].sel[1].reguler).toBe(5);
    expect(lama.label).toBe("Resmi");
  });
});
