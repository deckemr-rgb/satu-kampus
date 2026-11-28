import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  beban2024,
  kuotaIupPerTahun,
  mahasiswaAktif2025,
  mahasiswaBaru2025,
  pendapatan2024,
  proporsiJenjangLama,
  surplus,
} from "@/data/resmi";
import { bukaDb } from "@/lib/db/buka";
import {
  JENJANG,
  KATEGORI_BEBAN,
  KATEGORI_PENDAPATAN,
} from "@/lib/konektor/tipe";
import { dumpKanonik, sha256 } from "@/lib/snapshot";
import { bangkitDataset } from ".";
import { RENTANG_TARIF_IUP, tarifKelompok } from "./akademik";
import { isiDbDummy } from "./isi-db";
import { pendapatanUktTahunan, s1Reguler } from "./kalibrasi";
import { BARIS_SK, FAKULTAS, kategoriJalurPasca } from "./struktur";

const d = bangkitDataset();
const TA = "2025/2026";
const mhs = (ta: string) => d.mahasiswa.filter((m) => m.tahunAkademik === ta);
const trf = (ta: string) => d.tarif.filter((t) => t.tahunAkademik === ta);
const jumlah = (xs: { jumlah: number }[]) =>
  xs.reduce((a, x) => a + x.jumlah, 0);
const dalam = (x: number, target: number, toleransi: number) =>
  Math.abs(x - target) <= Math.abs(target) * toleransi;

describe("seed deterministik", () => {
  it("dump kanonik identik untuk dua pengisian terpisah", async () => {
    const a = bukaDb(":memory:");
    const b = bukaDb(":memory:");
    const ha = await isiDbDummy(a);
    const hb = await isiDbDummy(b);
    expect(ha).toEqual(hb);
    const da = dumpKanonik(a);
    expect(sha256(da)).toBe(sha256(dumpKanonik(b)));
    expect(da.length).toBeGreaterThan(1_000_000);
  });

  it("pembangkit tidak memakai sumber acak atau waktu", () => {
    const folder = path.dirname(
      new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
    );
    for (const f of readdirSync(folder).filter(
      (x) => x.endsWith(".ts") && !x.endsWith(".test.ts"),
    )) {
      const isi = readFileSync(path.join(folder, f), "utf8");
      expect(isi, f).not.toMatch(
        /Math\.random|Date\.now|new Date\(|randomUUID/,
      );
    }
  });
});

describe("struktur", () => {
  it("18 fakultas, 2 sekolah, ±80 prodi S1 reguler, 26–31 prodi IUP", () => {
    expect(d.unit.filter((u) => u.jenis === "fakultas")).toHaveLength(18);
    expect(d.unit.filter((u) => u.jenis === "sekolah")).toHaveLength(2);
    const s1 = d.prodi.filter((p) => p.jenjang === "S1");
    expect(s1.length).toBeGreaterThanOrEqual(70);
    expect(s1.length).toBeLessThanOrEqual(90);
    const iup = s1.filter((p) => p.iup).length;
    expect(iup).toBeGreaterThanOrEqual(kuotaIupPerTahun.nilai.prodiMin);
    expect(iup).toBeLessThanOrEqual(kuotaIupPerTahun.nilai.prodiMaks);
    expect(new Set(FAKULTAS.map((f) => f.id)).size).toBe(18);
  });

  it("setiap baris merujuk prodi dan unit yang ada", () => {
    const prodi = new Map(d.prodi.map((p) => [p.id, p]));
    const unit = new Set(d.unit.map((u) => u.id));
    for (const m of d.mahasiswa) {
      const p = prodi.get(m.prodiId);
      expect(p?.unitId).toBe(m.unitId);
      expect(p?.jenjang).toBe(m.jenjang);
    }
    for (const k of d.keuangan) expect(unit.has(k.unitId)).toBe(true);
  });
});

describe("kalibrasi mahasiswa (§6.2)", () => {
  const m = mhs(TA);
  const total = jumlah(m);

  it("total aktif TA 2025/2026 ≈ 65.000 (±2%)", () => {
    expect(dalam(total, mahasiswaAktif2025.nilai, 0.02)).toBe(true);
  });

  it("proporsi jenjang dalam ±2 poin persen dari data lama", () => {
    const lama = proporsiJenjangLama.nilai;
    const totalLama = Object.values(lama).reduce((a, b) => a + b, 0);
    for (const j of JENJANG) {
      const porsi = jumlah(m.filter((x) => x.jenjang === j)) / total;
      expect(Math.abs(porsi - lama[j] / totalLama), j).toBeLessThanOrEqual(
        0.02,
      );
    }
  });

  it("IUP aktif 4.000–4.600 dan mahasiswa baru 2025 sesuai berita", () => {
    const iup = jumlah(m.filter((x) => x.jalur === "IUP"));
    expect(iup).toBeGreaterThanOrEqual(4_000);
    expect(iup).toBeLessThanOrEqual(4_600);
    expect(
      jumlah(m.filter((x) => x.jenjang === "S1" && x.angkatan === 2025)),
    ).toBe(mahasiswaBaru2025.nilai.s1);
    expect(
      jumlah(m.filter((x) => x.jenjang === "SV" && x.angkatan === 2025)),
    ).toBe(mahasiswaBaru2025.nilai.vokasi);
  });

  it("angkatan TA 2025/2026 adalah 2022–2025", () => {
    expect([...new Set(m.map((x) => x.angkatan))].sort()).toEqual([
      2022, 2023, 2024, 2025,
    ]);
  });

  it("per prodi S1 reguler: kelompok 1–2 10–25%, kelompok 3–5 25–40%, KIP 8–15% dan hanya di kelompok 1–2", () => {
    const s1 = m.filter(s1Reguler);
    for (const p of new Set(s1.map((x) => x.prodiId))) {
      const xs = s1.filter((x) => x.prodiId === p);
      const n = jumlah(xs);
      const rendah = jumlah(xs.filter((x) => (x.kelompokUkt ?? 0) <= 2)) / n;
      const tengah =
        jumlah(
          xs.filter(
            (x) => (x.kelompokUkt ?? 0) >= 3 && (x.kelompokUkt ?? 0) <= 5,
          ),
        ) / n;
      const kip = xs.reduce((a, x) => a + x.jumlahKip, 0) / n;
      expect(rendah, p).toBeGreaterThanOrEqual(0.1 - 0.005);
      expect(rendah, p).toBeLessThanOrEqual(0.25 + 0.005);
      expect(tengah, p).toBeGreaterThanOrEqual(0.25 - 0.005);
      expect(tengah, p).toBeLessThanOrEqual(0.4 + 0.005);
      expect(kip, p).toBeGreaterThanOrEqual(0.08 - 0.005);
      expect(kip, p).toBeLessThanOrEqual(0.15 + 0.005);
      for (const x of xs)
        if ((x.kelompokUkt ?? 0) > 2) expect(x.jumlahKip).toBe(0);
    }
  });
});

describe("kalibrasi tarif (§6.2)", () => {
  const t = trf(TA);
  const peta = new Map(
    t.map((x) => [`${x.prodiId}|${x.jalur}|${x.kelompokUkt}`, x]),
  );

  it("kelompok 6 S1 Rp7,5–24,7 jt; 1–2 Rp0; 3/4/5 = 25/50/75%; Mandiri ≈1,4×; IPI Rp0–100 jt; KIP dibayar setara kelompok 3", () => {
    const s1 = d.prodi.filter((p) => p.jenjang === "S1");
    for (const p of s1) {
      const t6 = peta.get(`${p.id}|SNBP|6`)?.uktPerSemester ?? -1;
      expect(t6, p.id).toBeGreaterThanOrEqual(7_500_000);
      expect(t6, p.id).toBeLessThanOrEqual(24_700_000);
      for (const k of [1, 2, 3, 4, 5, 6]) {
        const snbp = peta.get(`${p.id}|SNBP|${k}`);
        const mandiri = peta.get(`${p.id}|Mandiri|${k}`);
        expect(snbp?.uktPerSemester).toBe(tarifKelompok(t6, k));
        expect(peta.get(`${p.id}|SNBT|${k}`)?.uktPerSemester).toBe(
          tarifKelompok(t6, k),
        );
        expect(
          Math.abs((mandiri?.uktPerSemester ?? 0) - 1.4 * tarifKelompok(t6, k)),
        ).toBeLessThanOrEqual(500);
        expect(mandiri?.ipi).toBeGreaterThanOrEqual(0);
        expect(mandiri?.ipi).toBeLessThanOrEqual(100_000_000);
        expect(snbp?.uktKipPerSemester).toBe(
          k <= 2 ? tarifKelompok(t6, 3) : null,
        );
      }
    }
    expect(
      Math.max(
        ...s1.map((p) => peta.get(`${p.id}|SNBP|6`)?.uktPerSemester ?? 0),
      ),
    ).toBe(24_700_000);
  });

  it("tarif IUP per fakultas Rp20–50 jt per semester", () => {
    for (const x of t.filter((x) => x.jalur === "IUP")) {
      expect(x.uktPerSemester).toBeGreaterThanOrEqual(RENTANG_TARIF_IUP[0]);
      expect(x.uktPerSemester).toBeLessThanOrEqual(RENTANG_TARIF_IUP[1]);
    }
  });

  it("tarif pascasarjana dan spesialis diambil dari baris SK 666/2025", () => {
    const pasca = t.filter((x) =>
      ["S2", "S3", "Spesialis"].includes(x.jenjang),
    );
    expect(pasca.length).toBeGreaterThan(300);
    const resmi = pasca.filter((x) => x.label === "Resmi");
    expect(resmi.length).toBeGreaterThan(200);
    const namaProdi = new Map(d.prodi.map((p) => [p.id, p.nama]));
    for (const x of resmi) {
      const cocok = BARIS_SK.filter(
        (b) =>
          b.j === x.jenjang &&
          b.prodi === namaProdi.get(x.prodiId) &&
          kategoriJalurPasca(b.jalur) === x.jalur,
      );
      expect(cocok.length, `${x.prodiId} ${x.jalur}`).toBeGreaterThan(0);
      for (const b of cocok) expect(b.ukt).toBe(x.uktPerSemester);
    }
    expect(
      t
        .filter((x) => x.jenjang === "Profesi")
        .every((x) => x.label === "Estimasi"),
    ).toBe(true);
  });
});

describe("kalibrasi pendapatan dan keuangan (§6.2)", () => {
  it("SPP+UKT seluruh jenjang TA 2024/2025 dari mahasiswa × tarif = laporan 2024 ±3%", () => {
    const v = pendapatanUktTahunan(mhs("2024/2025"), trf("2024/2025"));
    expect(dalam(v, pendapatan2024.nilai.sppUkt, 0.03)).toBe(true);
  });

  it("pendapatan UKT S1 reguler Rp300–400 M per tahun di setiap tahun akademik", () => {
    for (const ta of ["2024/2025", "2025/2026"]) {
      const v = pendapatanUktTahunan(mhs(ta), trf(ta), s1Reguler);
      expect(v, ta).toBeGreaterThanOrEqual(300_000_000_000);
      expect(v, ta).toBeLessThanOrEqual(400_000_000_000);
    }
  });

  it("agregasi bulanan 2024 per kategori = laporan 2024 ±1% dan surplus ±1%", () => {
    const k24 = d.keuangan.filter((k) => k.tahun === 2024);
    const sum = (jenis: string, kat?: string) =>
      k24
        .filter((k) => k.jenis === jenis && (!kat || k.kategori === kat))
        .reduce((a, k) => a + k.jumlah, 0);
    for (const kat of KATEGORI_PENDAPATAN)
      expect(
        dalam(sum("pendapatan", kat), pendapatan2024.nilai[kat], 0.01),
        kat,
      ).toBe(true);
    for (const kat of KATEGORI_BEBAN)
      expect(dalam(sum("beban", kat), beban2024.nilai[kat], 0.01), kat).toBe(
        true,
      );
    expect(dalam(sum("pendapatan"), pendapatan2024.nilai.total, 0.01)).toBe(
      true,
    );
    expect(dalam(sum("beban"), beban2024.nilai.total, 0.01)).toBe(true);
    expect(
      dalam(sum("pendapatan") - sum("beban"), surplus.nilai[2024], 0.01),
    ).toBe(true);
  });

  it("surplus 2023 dummy cocok dengan surplus 2023 laporan (±1%)", () => {
    const k = d.keuangan.filter((x) => x.tahun === 2023);
    const v = k.reduce(
      (a, x) => a + (x.jenis === "pendapatan" ? x.jumlah : -x.jumlah),
      0,
    );
    expect(dalam(v, surplus.nilai[2023], 0.01)).toBe(true);
  });

  it("setiap unit-kategori punya 12 bulan per tahun", () => {
    const hitung = new Map<string, number>();
    for (const k of d.keuangan) {
      const kunci = `${k.tahun}|${k.unitId}|${k.jenis}|${k.kategori}`;
      hitung.set(kunci, (hitung.get(kunci) ?? 0) + 1);
    }
    for (const [kunci, n] of hitung) expect(n, kunci).toBe(12);
  });
});
