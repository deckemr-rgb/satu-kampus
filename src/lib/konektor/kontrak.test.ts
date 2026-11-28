// Tes kontrak: Dummy, Csv (dua format), dan Rest (server tiruan lokal) menghasilkan DataBasis setara.
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { bangkitDataset } from "@/data/seed";
import {
  jsonKanonik,
  sha256,
  tarikAkademik,
  tarikKeuangan,
} from "@/lib/snapshot";
import { konektorCsv } from "./csv";
import { eksporCsv } from "./csv/ekspor";
import { konektorDummy } from "./dummy";
import { pastikanHostLokal } from "./jaga-host";
import { konektorAkademik, konektorKeuangan } from "./pabrik";
import { jenisKonektor } from "./pilihan";
import { konektorRest } from "./rest";
import { mulaiServerTiruan } from "./rest/tiruan";
import type { AkademikConnector, KeuanganConnector } from "./tipe";

const folderSementara: string[] = [];
const buatFolder = () => {
  const f = mkdtempSync(path.join(tmpdir(), "sk-kontrak-"));
  folderSementara.push(f);
  return f;
};

let acuan: { akademik: string; keuangan: string };
let tiruan: Awaited<ReturnType<typeof mulaiServerTiruan>>;
const KUNCI_TIRUAN = "kunci-tiruan-uji";

beforeAll(async () => {
  const d = konektorDummy();
  acuan = {
    akademik: sha256(jsonKanonik(await tarikAkademik(d))),
    keuangan: sha256(jsonKanonik(await tarikKeuangan(d))),
  };
  tiruan = await mulaiServerTiruan({
    apiKey: KUNCI_TIRUAN,
    sumber: d,
    ganti: { prodiId: "kode_prodi", unitId: "kode_unit" },
    gagalAwal: 1,
  });
});
afterAll(async () => {
  await tiruan?.tutup();
  for (const f of folderSementara) rmSync(f, { recursive: true, force: true });
});

const kasus: [string, () => AkademikConnector & KeuanganConnector][] = [
  ["dummy", () => konektorDummy()],
  [
    "csv rupiah polos",
    () => {
      const f = buatFolder();
      eksporCsv(bangkitDataset(), f);
      return konektorCsv({ folder: f });
    },
  ],
  [
    "csv juta id-ID titik koma",
    () => {
      const f = buatFolder();
      const a = { satuan: "juta", formatAngka: "id-ID", pemisah: ";" } as const;
      eksporCsv(bangkitDataset(), f, {
        "keuangan.csv": a,
        "posisi.csv": a,
        "tarif.csv": { ...a, satuan: "ribu" },
      });
      return konektorCsv({ folder: f });
    },
  ],
  [
    "rest ke server tiruan",
    () =>
      konektorRest({
        baseUrl: tiruan.url,
        apiKey: KUNCI_TIRUAN,
        peta: { kode_prodi: "prodiId", kode_unit: "unitId" },
        cobaUlang: 2,
      }),
  ],
];

describe.each(kasus)("kontrak konektor: %s", (_nama, buat) => {
  it("isi akademik dan keuangan identik dengan acuan (hash kanonik)", async () => {
    const k = buat();
    expect(sha256(jsonKanonik(await tarikAkademik(k)))).toBe(acuan.akademik);
    expect(sha256(jsonKanonik(await tarikKeuangan(k)))).toBe(acuan.keuangan);
  });

  it("menyaring tahun keuangan dan tahun akademik", async () => {
    const k = buat();
    const keu = await k.keuangan(2024, 2024);
    expect(keu.length).toBeGreaterThan(0);
    expect(keu.every((b) => b.tahun === 2024)).toBe(true);
    const ta = await k.tahunAkademik();
    expect(ta).toEqual(["2024/2025", "2025/2026"]);
    expect(
      (await k.mahasiswa(ta[1])).every((m) => m.tahunAkademik === ta[1]),
    ).toBe(true);
  });
});

describe("pemilihan konektor dan batas", () => {
  it("env memilih implementasi per domain; bawaan dummy; nilai tak dikenal ditolak", () => {
    expect(jenisKonektor("keuangan", {})).toBe("dummy");
    expect(jenisKonektor("akademik", { KONEKTOR_AKADEMIK: "CSV" })).toBe("csv");
    expect(() =>
      jenisKonektor("keuangan", { KONEKTOR_KEUANGAN: "oracle" }),
    ).toThrow(/tidak dikenal/);
    expect(konektorKeuangan({}).info.jenis).toBe("dummy");
    expect(
      konektorAkademik({ KONEKTOR_AKADEMIK: "csv", CSV_FOLDER: buatFolder() })
        .info.jenis,
    ).toBe("csv");
    expect(() => konektorKeuangan({ KONEKTOR_KEUANGAN: "sql" })).toThrow(/S6/);
  });

  it("konektor Rest menolak host selain localhost dan API key kosong", () => {
    expect(() =>
      pastikanHostLokal("https://simaster.ugm.ac.id/api", {}),
    ).toThrow(/ditolak/);
    expect(() =>
      konektorRest({ baseUrl: "https://contoh.ac.id", apiKey: "x", env: {} }),
    ).toThrow(/ditolak/);
    expect(() =>
      konektorRest({ baseUrl: "http://127.0.0.1:1", apiKey: "" }),
    ).toThrow(/API key/);
    expect(() => pastikanHostLokal("http://localhost:3200", {})).not.toThrow();
  });

  it("konektor Rest gagal jelas bila kunci salah (401 tidak diulang)", async () => {
    const k = konektorRest({
      baseUrl: tiruan.url,
      apiKey: "salah",
      cobaUlang: 2,
    });
    await expect(k.unit()).rejects.toThrow(/401/);
  });

  it("src/app dan src/fitur tidak mengimpor implementasi konektor", () => {
    const akar = path.resolve("src");
    const berkas: string[] = [];
    const jelajah = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = path.join(d, n);
        if (statSync(p).isDirectory()) jelajah(p);
        else if (/\.(ts|tsx)$/.test(n)) berkas.push(p);
      }
    };
    jelajah(path.join(akar, "app"));
    jelajah(path.join(akar, "fitur"));
    for (const b of berkas)
      expect(readFileSync(b, "utf8"), b).not.toMatch(
        /konektor\/(dummy|csv|rest|pabrik)|data\/seed/,
      );
  });
});
