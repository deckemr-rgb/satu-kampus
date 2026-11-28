// hitungSkenario: seluruh rangkaian per tahun untuk kedua mode peluncuran.
import { describe, expect, it } from "vitest";
import { hitungSkenario } from "@/lib/simulator";
import {
  ASUMSI_NOL,
  beban,
  dataKecil,
  pendapatan,
  skenarioKecil,
} from "./contoh.uji";
import type { HasilTahun, TuasDipilih } from "./tipe";

const nilai = (ts: HasilTahun[], k: "celah" | "surplusAkhir" | "cadangan") =>
  ts.map((t) => t[k].nilai);

// Celah 92 per tahun (baris angkatan 2025), surplus baseline 10, cadangan awal 15.
const dataDefisit = dataKecil(
  [{ kelompok: 6, angkatan: 2025, jumlah: 10, kip: 2, ukt: 5, uktKip: 3 }],
  [pendapatan(2026, "sppUkt", 1_000), beban(2026, "barangJasa", 990)],
  { tahun: 2026, kas: 15, danaAbadi: 0 },
);

describe("hitungSkenario · cadangan habis di tengah horizon (Fokus #2)", () => {
  const h = hitungSkenario(dataDefisit, skenarioKecil());

  it("kedua mode peluncuran selalu ada", () => {
    expect(Object.keys(h.perMode).sort()).toEqual([
      "angkatanBaru",
      "semuaAngkatan",
    ]);
    expect(h.perMode.semuaAngkatan.perTahun.map((t) => t.tahun)).toEqual([
      2027, 2028, 2029, 2030,
    ]);
  });

  it("semua angkatan: cadangan berlanjut negatif tanpa dipotong ke nol", () => {
    const s = h.perMode.semuaAngkatan.perTahun;
    expect(nilai(s, "celah")).toEqual([92, 92, 92, 92]);
    expect(nilai(s, "surplusAkhir")).toEqual([-82, -82, -82, -82]);
    expect(nilai(s, "cadangan")).toEqual([-67, -149, -231, -313]);
    expect(s.map((t) => t.cadanganNegatif)).toEqual([true, true, true, true]);
  });

  it("angkatan baru: angkatan 2025 tetap membayar, angkatan 2027 masuk bebas", () => {
    const b = h.perMode.angkatanBaru.perTahun;
    expect(nilai(b, "celah")).toEqual([0, 92, 92, 92]);
    expect(nilai(b, "cadangan")).toEqual([25, -57, -139, -221]);
    expect(b.map((t) => t.cadanganNegatif)).toEqual([false, true, true, true]);
  });

  it("jejak cadangan menyebut cadangan sebelumnya dan surplus akhir", () => {
    const t = h.perMode.semuaAngkatan.perTahun[1];
    expect(t.cadangan.jejak.input).toEqual({
      cadanganSebelumnya: -67,
      surplusAkhir: -82,
    });
    expect(h.perMode.semuaAngkatan.cadanganAwal.nilai).toBe(15);
  });
});

describe("hitungSkenario · kapasitas tuas dari data", () => {
  const data = dataKecil(
    [
      { kelompok: 6, angkatan: 2026, jumlah: 1, ukt: 50 },
      {
        prodiId: "iup",
        jalur: "IUP",
        kelompok: null,
        angkatan: 2026,
        jumlah: 10,
        ukt: 50,
      },
      {
        prodiId: "s2i",
        jenjang: "S2",
        jalur: "Internasional",
        kelompok: null,
        angkatan: 2026,
        jumlah: 2,
        ukt: 100,
      },
      {
        prodiId: "s2r",
        jenjang: "S2",
        jalur: "Reguler",
        kelompok: null,
        angkatan: 2026,
        jumlah: 5,
        ukt: 10,
      },
    ],
    [
      pendapatan(2026, "sppUkt", 500),
      pendapatan(2026, "kontrak", 100),
      pendapatan(2026, "bpptnbh", 100),
      pendapatan(2026, "rsKlinik", 50),
      pendapatan(2026, "entitasAnak", 50),
      beban(2026, "barangJasa", 400),
      beban(2026, "perjalanan", 100),
      beban(2026, "personil", 280),
    ],
    { tahun: 2026, kas: 0, danaAbadi: 1_000 },
  );
  const kapasitas = (tuas: TuasDipilih[], tahun = 2027, ubah = {}) => {
    const h = hitungSkenario(data, skenarioKecil({ tuas, ...ubah }));
    const t = h.perMode.semuaAngkatan.perTahun.find((x) => x.tahun === tahun);
    return Object.fromEntries(
      (t?.kontribusi ?? []).map((k) => [k.tuasId, k.kapasitas.nilai]),
    );
  };

  it("efisiensi per kategori dan unit, dengan pagu", () => {
    const butir = [
      { kategori: "barangJasa", unitId: null, persen: 0.05 },
      { kategori: "perjalanan", unitId: "f1", persen: 0.2 },
      { kategori: "personil", unitId: "f2", persen: 0.1 },
    ];
    expect(kapasitas([{ id: "efisiensi", butir, pagu: null }])).toEqual({
      efisiensi: 40,
    });
    expect(kapasitas([{ id: "efisiensi", butir, pagu: 30 }])).toEqual({
      efisiensi: 30,
    });
  });

  it("overhead kontrak, margin unit usaha, sumbangan bertumbuh, eksternal, porsi surplus", () => {
    const tuas: TuasDipilih[] = [
      { id: "overhead", persen: 0.1 },
      { id: "margin", persen: 0.02 },
      { id: "sumbangan", target: 10, pertumbuhan: 0.5 },
      {
        id: "eksternal",
        butir: [
          {
            id: "x",
            nama: "Contoh",
            rendah: 4,
            tinggi: 10,
            titik: "tengah",
            kepastian: "rendah",
          },
        ],
      },
      { id: "surplus", porsi: 0.5 },
    ];
    expect(kapasitas(tuas)).toEqual({
      overhead: 10,
      margin: 2,
      sumbangan: 10,
      eksternal: 7,
      surplus: 10,
    });
    // 10 × 1,5² = 22,5 → 23.
    expect(kapasitas(tuas, 2029).sumbangan).toBe(23);
  });

  it("tarif nonreguler: IUP dan pasca internasional; reguler hanya bila dibuka; elastisitas bila aktif", () => {
    expect(
      kapasitas([{ id: "tarif", persen: 0.05, bukaReguler: false }]),
    ).toEqual({
      tarif: 70,
    });
    expect(
      kapasitas([{ id: "tarif", persen: 0.05, bukaReguler: true }]),
    ).toEqual({
      tarif: 75,
    });
    // 1400 × (1,05 × (1 − 0,4 × 0,05) − 1) = 40,6 → 41.
    expect(
      kapasitas([{ id: "tarif", persen: 0.05, bukaReguler: false }], 2027, {
        efekLanjutan: { mandiri: false, elastisitas: true },
      }),
    ).toEqual({ tarif: 41 });
  });

  it("dana abadi dipaksa terakhir walau dikirim pertama, dan hasilnya sama", () => {
    const awal: TuasDipilih[] = [
      { id: "danaAbadi", setoran: 0 },
      { id: "overhead", persen: 0.1 },
    ];
    const akhir: TuasDipilih[] = [
      { id: "overhead", persen: 0.1 },
      { id: "danaAbadi", setoran: 0 },
    ];
    const a = hitungSkenario(data, skenarioKecil({ tuas: awal }));
    const b = hitungSkenario(data, skenarioKecil({ tuas: akhir }));
    expect(a.urutanTuas).toEqual(["overhead", "danaAbadi"]);
    expect(a.perMode).toEqual(b.perMode);
    const t = a.perMode.semuaAngkatan.perTahun[0];
    expect(t.kontribusi.map((k) => k.tuasId)).toEqual([
      "overhead",
      "danaAbadi",
    ]);
    // Celah 100, overhead 10, hasil dana abadi 5% × 1000 = 50 dipakai seluruhnya.
    expect(t.imbalHasilDipakai.nilai).toBe(50);
    expect(t.danaAbadi.nilai).toBe(1_000);
  });

  it("tanpa tuas dana abadi, hasil tetap diinvestasikan ulang dan setoran menambah saldo", () => {
    const tanpa = hitungSkenario(data, skenarioKecil());
    expect(
      tanpa.perMode.semuaAngkatan.perTahun.map((t) => t.danaAbadi.nilai),
    ).toEqual([1_050, 1_103, 1_158, 1_216]);
    const setor = hitungSkenario(
      data,
      skenarioKecil({ tuas: [{ id: "danaAbadi", setoran: 100 }] }),
    );
    // Celah 100 ≥ hasil, jadi seluruh hasil dipakai; saldo naik sebesar setoran.
    expect(
      setor.perMode.semuaAngkatan.perTahun.map((t) => t.danaAbadi.nilai),
    ).toEqual([1_100, 1_200, 1_300, 1_400]);
  });

  it("tuas 7 tidak menambah surplus akhir", () => {
    const tanpa = hitungSkenario(data, skenarioKecil());
    const dengan = hitungSkenario(
      data,
      skenarioKecil({ tuas: [{ id: "surplus", porsi: 1 }] }),
    );
    expect(
      nilai(dengan.perMode.semuaAngkatan.perTahun, "surplusAkhir"),
    ).toEqual(nilai(tanpa.perMode.semuaAngkatan.perTahun, "surplusAkhir"));
    expect(dengan.perMode.semuaAngkatan.perTahun[0].sisaCelah.nilai).toBe(80);
  });

  it("peringatan untuk efek lanjutan dan tarif reguler yang dibuka", () => {
    const h = hitungSkenario(
      data,
      skenarioKecil({
        tuas: [{ id: "tarif", persen: 0.05, bukaReguler: true }],
        efekLanjutan: { mandiri: true, elastisitas: true },
      }),
    );
    expect(h.peringatan.join(" ")).toMatch(/Mandiri/);
    expect(h.peringatan.join(" ")).toMatch(/elastisitas/i);
    expect(h.peringatan.join(" ")).toMatch(/reguler/i);
    expect(hitungSkenario(data, skenarioKecil()).peringatan).toEqual([]);
  });
});

describe("hitungSkenario · tahun sebelum horizon", () => {
  it("surplus baseline tahun antara tutup buku dan horizon masuk cadangan; hasil dana abadi diinvestasikan ulang", () => {
    const data = dataKecil(
      [{ kelompok: 6, angkatan: 2025, jumlah: 1, ukt: 10 }],
      [pendapatan(2025, "sppUkt", 100), beban(2025, "barangJasa", 90)],
      { tahun: 2024, kas: 5, danaAbadi: 100 },
    );
    const h = hitungSkenario(data, skenarioKecil());
    // 2025 data (+10), 2026 proyeksi (+10): cadangan awal horizon 25.
    expect(h.perMode.semuaAngkatan.cadanganAwal.nilai).toBe(25);
    // Dana abadi 100 → 105 → 110 (dibulatkan per tahun).
    expect(h.perMode.semuaAngkatan.danaAbadiAwal.nilai).toBe(110);
  });

  it("menolak horizon di luar 2027–2035 dan dari > sampai", () => {
    expect(() =>
      hitungSkenario(
        dataDefisit,
        skenarioKecil({ horizon: { dari: 2027, sampai: 2036 } }),
      ),
    ).toThrow();
    expect(() =>
      hitungSkenario(
        dataDefisit,
        skenarioKecil({ horizon: { dari: 2030, sampai: 2028 } }),
      ),
    ).toThrow();
    expect(ASUMSI_NOL.imbalHasilDanaAbadi).toBe(0.05);
  });
});
