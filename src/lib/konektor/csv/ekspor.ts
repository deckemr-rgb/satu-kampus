// Tulis DataBasis ke folder CSV + manifest.json dalam format yang bisa dibaca konektorCsv.
// Dipakai untuk contoh berkas impor bagi unit TI dan untuk tes kontrak konektor.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import type { DataBasis } from "../tipe";
import { dariRupiah, type FormatAngka, type Satuan } from "./angka";
import { DEFINISI_BERKAS, type Manifest, type NamaBerkas } from "./index";

type AturanEkspor = {
  satuan: Satuan;
  formatAngka: FormatAngka;
  pemisah?: "," | ";";
};

const SUMBER: Record<NamaBerkas, keyof DataBasis> = {
  "unit.csv": "unit",
  "prodi.csv": "prodi",
  "mahasiswa.csv": "mahasiswa",
  "tarif.csv": "tarif",
  "keuangan.csv": "keuangan",
  "posisi.csv": "posisi",
};

export function eksporCsv(
  data: DataBasis,
  folder: string,
  aturan: Partial<Record<NamaBerkas, AturanEkspor>> = {},
  bawaan: AturanEkspor = { satuan: "rupiah", formatAngka: "polos" },
) {
  mkdirSync(folder, { recursive: true });
  const manifest: Manifest = { versi: 1, berkas: {} };
  for (const nama of Object.keys(SUMBER) as NamaBerkas[]) {
    const a = { pemisah: "," as const, ...bawaan, ...aturan[nama] };
    const kolom = DEFINISI_BERKAS[nama].kolom as Record<string, string>;
    const field = Object.keys(kolom);
    const baris = (
      data[SUMBER[nama]] as unknown as Record<string, unknown>[]
    ).map((r) =>
      field.map((f) => {
        const v = r[f];
        if (v == null) return "";
        if (kolom[f].startsWith("rupiah"))
          return dariRupiah(v as number, a.satuan, a.formatAngka);
        if (
          typeof v === "number" &&
          a.formatAngka === "id-ID" &&
          f !== "angkatan" &&
          f !== "tahun"
        )
          return dariRupiah(v, "rupiah", "id-ID");
        return String(v);
      }),
    );
    writeFileSync(
      path.join(folder, nama),
      `${Papa.unparse({ fields: field, data: baris }, { delimiter: a.pemisah, newline: "\n" })}\n`,
      "utf8",
    );
    manifest.berkas[nama] = {
      satuan: a.satuan,
      formatAngka: a.formatAngka,
      pemisah: a.pemisah,
      kolom: {},
    };
  }
  writeFileSync(
    path.join(folder, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
}
