// Air terjun satu tahun (PROMPT §7.1 langkah 3–8) dari kasus hitung tangan SPEC.md.
import { describe, expect, it } from "vitest";
import { hitungAirTerjun, kebutuhanCadangan } from "./air-terjun";

const dipakai = (h: ReturnType<typeof hitungAirTerjun>, id: string) =>
  h.kontribusi.find((k) => k.tuasId === id);

describe("hitungAirTerjun · kasus hitung tangan", () => {
  it("surplus dan dana abadi: sisa 10, surplus akhir −10, cadangan −5, dana abadi 200", () => {
    const h = hitungAirTerjun({
      celah: 100,
      surplusBaseline: 30,
      tuas: [
        { tuasId: "efisiensi", kapasitas: 50, kepastian: "sedang" },
        { tuasId: "surplus", kapasitas: 30, kepastian: "sedang" },
      ],
      danaAbadi: { saldo: 200, setoran: 0, imbalHasil: 10 },
      cadanganSebelumnya: 5,
    });
    expect(dipakai(h, "efisiensi")).toMatchObject({
      dipakai: 50,
      kelebihan: 0,
    });
    expect(dipakai(h, "surplus")).toMatchObject({ dipakai: 30, kelebihan: 0 });
    expect(h.imbalHasilDipakai).toBe(10);
    expect(h.sisaCelah).toBe(10);
    expect(h.surplusAkhir).toBe(-10);
    expect(h.cadangan).toBe(-5);
    expect(h.danaAbadi).toBe(200);
  });

  it("kelebihan (Fokus #1): efisiensi dipakai 30, kelebihan 20, surplus akhir 20, hasil dipakai 0, saldo 104", () => {
    const h = hitungAirTerjun({
      celah: 30,
      surplusBaseline: 20,
      tuas: [{ tuasId: "efisiensi", kapasitas: 50, kepastian: "sedang" }],
      danaAbadi: { saldo: 100, setoran: 0, imbalHasil: 4 },
      cadanganSebelumnya: 0,
    });
    expect(dipakai(h, "efisiensi")).toMatchObject({
      kapasitas: 50,
      dipakai: 30,
      kelebihan: 20,
    });
    // Kelebihan tidak menaikkan surplus: 20 − 30 + 30 = 20, bukan 40.
    expect(h.surplusAkhir).toBe(20);
    expect(h.imbalHasilDipakai).toBe(0);
    expect(h.danaAbadi).toBe(104);
    expect(h.sisaCelah).toBe(0);
  });

  it("tahun kedua defisit: cadangan −13, kebutuhan cadangan tambahan 13", () => {
    const h = hitungAirTerjun({
      celah: 8,
      surplusBaseline: 0,
      tuas: [],
      danaAbadi: { saldo: 0, setoran: 0, imbalHasil: 0 },
      cadanganSebelumnya: -5,
    });
    expect(h.surplusAkhir).toBe(-8);
    expect(h.cadangan).toBe(-13);
    expect(kebutuhanCadangan([-5, -13])).toBe(13);
    expect(kebutuhanCadangan([4, 1])).toBe(0);
  });
});

describe("hitungAirTerjun · aturan", () => {
  it("alokasi surplus dibatasi surplus baseline positif dan tidak menambah surplus akhir", () => {
    const tanpa = hitungAirTerjun({
      celah: 50,
      surplusBaseline: 20,
      tuas: [],
      danaAbadi: { saldo: 0, setoran: 0, imbalHasil: 0 },
      cadanganSebelumnya: 0,
    });
    const dengan = hitungAirTerjun({
      celah: 50,
      surplusBaseline: 20,
      tuas: [{ tuasId: "surplus", kapasitas: 999, kepastian: "sedang" }],
      danaAbadi: { saldo: 0, setoran: 0, imbalHasil: 0 },
      cadanganSebelumnya: 0,
    });
    expect(dipakai(dengan, "surplus")?.dipakai).toBe(20);
    expect(dengan.sisaCelah).toBe(30);
    expect(dengan.surplusAkhir).toBe(tanpa.surplusAkhir);
    const negatif = hitungAirTerjun({
      celah: 50,
      surplusBaseline: -10,
      tuas: [{ tuasId: "surplus", kapasitas: 999, kepastian: "sedang" }],
      danaAbadi: { saldo: 0, setoran: 0, imbalHasil: 0 },
      cadanganSebelumnya: 0,
    });
    expect(dipakai(negatif, "surplus")?.dipakai).toBe(0);
  });

  it("prioritas: memindah tuas surplus ke depan mengubah pemakaian efisiensi", () => {
    const masukan = (urut: ("efisiensi" | "surplus")[]) =>
      hitungAirTerjun({
        celah: 60,
        surplusBaseline: 30,
        tuas: urut.map((tuasId) => ({
          tuasId,
          kapasitas: tuasId === "efisiensi" ? 50 : 30,
          kepastian: "sedang" as const,
        })),
        danaAbadi: { saldo: 0, setoran: 0, imbalHasil: 0 },
        cadanganSebelumnya: 0,
      });
    const efisiensiDulu = masukan(["efisiensi", "surplus"]);
    expect(dipakai(efisiensiDulu, "efisiensi")?.dipakai).toBe(50);
    expect(dipakai(efisiensiDulu, "surplus")?.dipakai).toBe(10);
    expect(efisiensiDulu.surplusAkhir).toBe(20);
    const surplusDulu = masukan(["surplus", "efisiensi"]);
    expect(dipakai(surplusDulu, "surplus")?.dipakai).toBe(30);
    expect(dipakai(surplusDulu, "efisiensi")).toMatchObject({
      dipakai: 30,
      kelebihan: 20,
    });
    expect(surplusDulu.surplusAkhir).toBe(0);
  });

  it("pokok dana abadi tidak pernah turun: saldo baru ≥ saldo lama + setoran", () => {
    const h = hitungAirTerjun({
      celah: 1_000,
      surplusBaseline: 0,
      tuas: [],
      danaAbadi: { saldo: 500, setoran: 7, imbalHasil: 25 },
      cadanganSebelumnya: 0,
    });
    expect(h.imbalHasilDipakai).toBe(25);
    expect(h.danaAbadi).toBe(507);
    expect(h.sisaCelah).toBe(975);
  });

  it("identitas: surplus akhir = baseline − alokasi surplus − sisa celah", () => {
    const h = hitungAirTerjun({
      celah: 90,
      surplusBaseline: 40,
      tuas: [
        { tuasId: "overhead", kapasitas: 15, kepastian: "sedang" },
        { tuasId: "surplus", kapasitas: 25, kepastian: "sedang" },
        { tuasId: "sumbangan", kapasitas: 11, kepastian: "rendah" },
      ],
      danaAbadi: { saldo: 100, setoran: 0, imbalHasil: 6 },
      cadanganSebelumnya: 3,
    });
    const alokasi = dipakai(h, "surplus")?.dipakai ?? 0;
    expect(h.surplusAkhir).toBe(40 - alokasi - h.sisaCelah);
    expect(h.cadangan).toBe(3 + h.surplusAkhir);
  });

  it("celah nol: semua kontribusi menjadi kelebihan", () => {
    const h = hitungAirTerjun({
      celah: 0,
      surplusBaseline: 10,
      tuas: [{ tuasId: "overhead", kapasitas: 15, kepastian: "sedang" }],
      danaAbadi: { saldo: 100, setoran: 0, imbalHasil: 5 },
      cadanganSebelumnya: 0,
    });
    expect(dipakai(h, "overhead")).toMatchObject({ dipakai: 0, kelebihan: 15 });
    expect(h.surplusAkhir).toBe(10);
    expect(h.danaAbadi).toBe(105);
  });
});
