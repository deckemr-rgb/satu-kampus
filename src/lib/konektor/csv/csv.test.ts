// Fokus #3: satuan juta, pemisah ribuan titik, baris kosong, baris rusak → konversi benar atau dilaporkan.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { GalatImpor, konektorCsv } from ".";

const folder: string[] = [];
afterEach(() => {
  for (const f of folder.splice(0)) rmSync(f, { recursive: true, force: true });
});

function siapkan(berkas: Record<string, string>, manifest: unknown) {
  const f = mkdtempSync(path.join(tmpdir(), "sk-csv-"));
  folder.push(f);
  writeFileSync(path.join(f, "manifest.json"), JSON.stringify(manifest));
  for (const [nama, isi] of Object.entries(berkas))
    writeFileSync(path.join(f, nama), isi);
  return f;
}

const KEUANGAN_JUTA = [
  "unitId;tahun;bulan;jenis;kategori;jumlah;anggaran",
  "pusat;2024;1;pendapatan;sppUkt;1.096.612,658187;1.100.000",
  "pusat;2024;2;beban;personil;12,5;",
  "",
  "teknik;2024;3;beban;perjalanan;0,000001;0",
  "",
].join("\n");

const POSISI =
  "tanggal,kas,investasiJangkaPendek,danaAbadi,label\n2024-12-31,484426636681,199161619865,431543211434,Resmi\n";

describe("konektor Csv", () => {
  it("mengonversi satuan juta format id-ID ke rupiah utuh dan melaporkan baris kosong", async () => {
    const f = siapkan(
      { "keuangan.csv": KEUANGAN_JUTA },
      {
        versi: 1,
        berkas: {
          "keuangan.csv": {
            satuan: "juta",
            formatAngka: "id-ID",
            pemisah: ";",
          },
        },
      },
    );
    const k = konektorCsv({ folder: f });
    const baris = await k.keuangan(2024, 2024);
    expect(baris.map((b) => b.jumlah)).toEqual([
      1_096_612_658_187, 12_500_000, 1,
    ]);
    expect(baris[0].anggaran).toBe(1_100_000_000_000);
    expect(baris[1].anggaran).toBeNull();
    const lap = k.periksa(["keuangan.csv"]);
    expect(lap.lulus).toBe(true);
    expect(lap.masalah).toEqual([
      {
        tingkat: "peringatan",
        berkas: "keuangan.csv",
        baris: 4,
        kolom: undefined,
        pesan: "Baris kosong, dilewati.",
      },
    ]);
  });

  it("satuan wajib dinyatakan: tanpa satuan berkas ditolak, tidak ada angka ×1.000.000 yang lolos diam-diam", async () => {
    const f = siapkan(
      { "keuangan.csv": KEUANGAN_JUTA },
      {
        versi: 1,
        berkas: { "keuangan.csv": { formatAngka: "id-ID", pemisah: ";" } },
      },
    );
    const k = konektorCsv({ folder: f });
    await expect(k.keuangan(2024, 2024)).rejects.toBeInstanceOf(GalatImpor);
    expect(k.periksa(["keuangan.csv"]).masalah[0].pesan).toMatch(
      /Satuan nominal wajib/,
    );
  });

  it("baris rusak dilaporkan dengan nomor baris dan kolom; seluruh berkas tidak dipakai", async () => {
    const isi = [
      "unitId,tahun,bulan,jenis,kategori,jumlah,anggaran",
      "pusat,2024,1,pendapatan,sppUkt,1000,",
      "pusat,2024,13,beban,personil,1000,", // bulan tidak valid
      "pusat,2024,2,beban,personil,1.000.000,", // pemisah ribuan di format polos
      "pusat,2024,3,beban,personil,,", // jumlah kosong
      "pusat,2024,1,pendapatan,sppUkt,5,", // kunci ganda dengan baris 2
      "pusat,2024,4,beban", // kolom kurang
    ].join("\n");
    const f = siapkan(
      { "keuangan.csv": isi },
      {
        versi: 1,
        berkas: { "keuangan.csv": { satuan: "rupiah", formatAngka: "polos" } },
      },
    );
    const k = konektorCsv({ folder: f });
    const lap = k.periksa(["keuangan.csv"]);
    expect(lap.lulus).toBe(false);
    const ringkas = lap.masalah
      .filter((m) => m.tingkat === "galat")
      .map((m) => [m.baris, m.kolom]);
    expect(ringkas).toEqual([
      [3, "bulan"],
      [4, "jumlah"],
      [5, "jumlah"],
      [6, undefined],
      [7, undefined],
    ]);
    expect(lap.masalah.find((m) => m.baris === 4)?.pesan).toMatch(/id-ID/);
    await expect(k.keuangan(2024, 2024)).rejects.toThrow(/5 galat/);
  });

  it("pemetaan kolom sumber ke field Satu Kampus", async () => {
    const isi =
      "TANGGAL,KAS,INVESTASI,DANA_ABADI,LABEL\n2024-12-31,484.426.636,199.161.619,431.543.211,Resmi\n";
    const f = siapkan(
      { "posisi.csv": isi },
      {
        versi: 1,
        berkas: {
          "posisi.csv": {
            satuan: "ribu",
            formatAngka: "id-ID",
            kolom: {
              TANGGAL: "tanggal",
              KAS: "kas",
              INVESTASI: "investasiJangkaPendek",
              DANA_ABADI: "danaAbadi",
              LABEL: "label",
            },
          },
        },
      },
    );
    expect(await konektorCsv({ folder: f }).posisi()).toEqual([
      {
        tanggal: "2024-12-31",
        kas: 484_426_636_000,
        investasiJangkaPendek: 199_161_619_000,
        danaAbadi: 431_543_211_000,
        label: "Resmi",
      },
    ]);
  });

  it("menolak berkas yang memuat kolom per orang", async () => {
    const isi =
      "tahunAkademik,unitId,prodiId,jenjang,jalur,kelompokUkt,angkatan,jumlah,jumlahKip,nim\n2025/2026,teknik,s1-teknik-sipil,S1,SNBP,6,2025,1,0,123\n";
    const f = siapkan(
      { "mahasiswa.csv": isi },
      { versi: 1, berkas: { "mahasiswa.csv": { formatAngka: "polos" } } },
    );
    const lap = konektorCsv({ folder: f }).periksa(["mahasiswa.csv"]);
    expect(lap.lulus).toBe(false);
    expect(lap.masalah[0].pesan).toMatch(/per orang tidak diterima: nim/);
  });

  it("jumlahKip melebihi jumlah ditolak lewat skema", () => {
    const isi =
      "tahunAkademik,unitId,prodiId,jenjang,jalur,kelompokUkt,angkatan,jumlah,jumlahKip\n2025/2026,teknik,s1-teknik-sipil,S1,SNBP,1,2025,3,4\n";
    const f = siapkan(
      { "mahasiswa.csv": isi },
      { versi: 1, berkas: { "mahasiswa.csv": { formatAngka: "polos" } } },
    );
    const lap = konektorCsv({ folder: f }).periksa(["mahasiswa.csv"]);
    expect(lap.masalah).toMatchObject([
      { tingkat: "galat", baris: 2, kolom: "jumlahKip" },
    ]);
  });

  it("manifest tidak ada atau berkas tidak terdaftar menjadi galat yang jelas", async () => {
    const tanpa = mkdtempSync(path.join(tmpdir(), "sk-csv-"));
    folder.push(tanpa);
    await expect(konektorCsv({ folder: tanpa }).posisi()).rejects.toThrow(
      /manifest\.json tidak ada/,
    );
    const f = siapkan({ "posisi.csv": POSISI }, { versi: 1, berkas: {} });
    await expect(konektorCsv({ folder: f }).posisi()).rejects.toThrow(
      /tidak ada di manifest/,
    );
  });
});
