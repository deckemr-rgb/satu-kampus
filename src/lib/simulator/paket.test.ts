// Paket opsi kebijakan pada data seed penuh, beserta invarian mesin dan kinerja (§14).
import { performance } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { bangkitDataset } from "@/data/seed";
import { paketAwal } from "@/fitur/ukt/paket";
import {
  hitungSkenario,
  MODE,
  ringkasPaket,
  TEKANAN_SIAP,
  ujiTekanan,
} from "@/lib/simulator";
import { asumsiBawaan } from "./baseline";
import type { HasilSkenario, Skenario } from "./tipe";

const data = bangkitDataset();
const asumsi = asumsiBawaan(data).nilai;
const paket = paketAwal(asumsi, ["akademik-uji", "keuangan-uji"]);

function periksaInvarian(h: HasilSkenario) {
  for (const mode of MODE) {
    const m = h.perMode[mode];
    let cadangan = m.cadanganAwal.nilai;
    let dana = m.danaAbadiAwal.nilai;
    for (const t of m.perTahun) {
      const alokasi =
        t.kontribusi.find((k) => k.tuasId === "surplus")?.nilai.nilai ?? 0;
      expect(t.surplusAkhir.nilai).toBe(
        t.surplusBaseline.nilai - alokasi - t.sisaCelah.nilai,
      );
      expect(t.cadangan.nilai).toBe(cadangan + t.surplusAkhir.nilai);
      expect(t.cadanganNegatif).toBe(t.cadangan.nilai < 0);
      // Pokok tidak pernah turun karena pemakaian.
      expect(t.danaAbadi.nilai).toBeGreaterThanOrEqual(
        dana + t.setoranDanaAbadi,
      );
      expect(t.imbalHasilDipakai.nilai).toBeLessThanOrEqual(t.imbalHasil.nilai);
      for (const k of t.kontribusi) {
        expect(k.nilai.nilai + k.kelebihan.nilai).toBe(k.kapasitas.nilai);
        expect(k.nilai.nilai).toBeGreaterThanOrEqual(0);
      }
      expect(t.kontribusi.at(-1)?.tuasId).toBe("danaAbadi");
      for (const v of [t.celah, t.surplusAkhir, t.cadangan, t.danaAbadi])
        expect(Number.isSafeInteger(v.nilai)).toBe(true);
      cadangan = t.cadangan.nilai;
      dana = t.danaAbadi.nilai;
    }
  }
}

describe("paket opsi kebijakan", () => {
  it("lima paket awal dengan nama dari SPEC, tanpa kata terlarang", () => {
    expect(paket.map((p) => p.nama)).toEqual([
      "Efisiensi dulu",
      "Kemitraan dan riset",
      "Filantropi dan sumber eksternal",
      "Bertahap hati-hati",
      "Cepat penuh",
    ]);
    const teks = JSON.stringify(paket).toLowerCase();
    for (const kata of [
      "terbaik",
      "rekomendasi",
      "direkomendasikan",
      "peringkat",
    ])
      expect(teks).not.toContain(kata);
    for (const p of paket) {
      expect(p.snapshotIds).toEqual(["akademik-uji", "keuangan-uji"]);
      expect(p.tuas.at(-1)?.id).toBe("danaAbadi");
    }
  });

  it.each(paket.map((p) => [p.nama, p] as const))(
    "%s: kedua mode dihitung, invarian terjaga, ringkasan lengkap",
    (_n, p: Skenario) => {
      const h = hitungSkenario(data, p);
      periksaInvarian(h);
      const r = ringkasPaket(h);
      for (const mode of MODE) {
        const ringkas = r.perMode[mode];
        expect(ringkas.cadanganTerendah.tahun).toBeGreaterThanOrEqual(
          p.horizon.dari,
        );
        expect(ringkas.kepastian.skor).toBeGreaterThanOrEqual(0);
        expect(ringkas.kepastian.skor).toBeLessThanOrEqual(1);
      }
      // Mode semua angkatan tidak pernah lebih lambat mencapai Rp0 penuh.
      const s = r.perMode.semuaAngkatan.tahunRp0Penuh;
      const b = r.perMode.angkatanBaru.tahunRp0Penuh;
      if (b !== null) expect(s).not.toBeNull();
      if (s !== null && b !== null) expect(s).toBeLessThanOrEqual(b);
    },
  );

  it("kelima uji tekanan berjalan pada setiap paket dan menjaga invarian", () => {
    for (const p of paket)
      for (const t of TEKANAN_SIAP) {
        const r = ujiTekanan(data, p, t);
        periksaInvarian(r.hasil);
        for (const mode of MODE)
          expect(
            r.perMode[mode].kebutuhanCadanganTambahan,
          ).toBeGreaterThanOrEqual(0);
      }
  });
});

describe("kinerja (§14)", () => {
  it("hitung ulang setelah tuas digeser ≤ 150 ms pada data seed penuh", () => {
    const p = paket[4];
    hitungSkenario(data, p); // pemanasan: basis per data disiapkan sekali
    const waktu: number[] = [];
    for (let i = 0; i < 7; i++) {
      const geser: Skenario = {
        ...p,
        tuas: p.tuas.map((t) =>
          t.id === "overhead" ? { ...t, persen: 0.05 + i * 0.01 } : t,
        ),
        horizon: { dari: 2027, sampai: 2035 },
      };
      const mulai = performance.now();
      hitungSkenario(data, geser);
      waktu.push(performance.now() - mulai);
    }
    waktu.sort((a, b) => a - b);
    const median = waktu[3];
    console.info(
      `hitung ulang median ${median.toFixed(2)} ms, maks ${waktu[6].toFixed(2)} ms`,
    );
    expect(median).toBeLessThanOrEqual(150);
  });
});
