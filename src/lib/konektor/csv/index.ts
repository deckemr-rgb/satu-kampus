// Konektor Csv: membaca ekspor agregat dari sistem kampus di satu folder (bawaan data/impor).
// Satuan nominal dan format angka wajib dinyatakan di manifest.json. Baris rusak dilaporkan
// dengan nomor baris; data tidak pernah dipakai sebagian bila ada galat.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import { type ZodType, z } from "zod";
import { kunci } from "@/lib/snapshot/kanonik";
import {
  type BarisKeuangan,
  type BarisMahasiswa,
  type BarisTarif,
  KOLOM_PER_ORANG,
  type KonektorAkademik,
  type KonektorKeuangan,
  type Posisi,
  type Prodi,
  SkemaBarisKeuangan,
  SkemaBarisMahasiswa,
  SkemaBarisTarif,
  SkemaPosisi,
  SkemaProdi,
  SkemaUnit,
  type Unit,
} from "../tipe";
import {
  type FormatAngka,
  keBulat,
  keRupiah,
  SATUAN,
  type Satuan,
} from "./angka";

type Tipe =
  | "teks"
  | "teks?"
  | "bulat"
  | "rupiah"
  | "rupiah?"
  | "boolean"
  | "kelompok";

const BERKAS = {
  "unit.csv": {
    skema: SkemaUnit,
    kolom: { id: "teks", nama: "teks", jenis: "teks", induk: "teks?" },
    kunci: kunci.unit,
  },
  "prodi.csv": {
    skema: SkemaProdi,
    kolom: {
      id: "teks",
      nama: "teks",
      unitId: "teks",
      jenjang: "teks",
      iup: "boolean",
    },
    kunci: kunci.prodi,
  },
  "mahasiswa.csv": {
    skema: SkemaBarisMahasiswa,
    kolom: {
      tahunAkademik: "teks",
      unitId: "teks",
      prodiId: "teks",
      jenjang: "teks",
      jalur: "teks",
      kelompokUkt: "kelompok",
      angkatan: "bulat",
      jumlah: "bulat",
      jumlahKip: "bulat",
    },
    kunci: kunci.mahasiswa,
  },
  "tarif.csv": {
    skema: SkemaBarisTarif,
    kolom: {
      tahunAkademik: "teks",
      prodiId: "teks",
      jenjang: "teks",
      jalur: "teks",
      kelompokUkt: "kelompok",
      uktPerSemester: "rupiah",
      ipi: "rupiah",
      bkt: "rupiah?",
      uktKipPerSemester: "rupiah?",
      label: "teks",
    },
    kunci: kunci.tarif,
  },
  "keuangan.csv": {
    skema: SkemaBarisKeuangan,
    kolom: {
      unitId: "teks",
      tahun: "bulat",
      bulan: "bulat",
      jenis: "teks",
      kategori: "teks",
      jumlah: "rupiah",
      anggaran: "rupiah?",
    },
    kunci: kunci.keuangan,
  },
  "posisi.csv": {
    skema: SkemaPosisi,
    kolom: {
      tanggal: "teks",
      kas: "rupiah",
      investasiJangkaPendek: "rupiah",
      danaAbadi: "rupiah",
      label: "teks",
    },
    kunci: kunci.posisi,
  },
} as const satisfies Record<
  string,
  { skema: ZodType; kolom: Record<string, Tipe>; kunci: (x: never) => string }
>;
export type NamaBerkas = keyof typeof BERKAS;
export const DAFTAR_BERKAS = Object.keys(BERKAS) as NamaBerkas[];
const punyaNominal = (b: NamaBerkas) =>
  Object.values(BERKAS[b].kolom).some((t) => t.startsWith("rupiah"));

const SkemaAturanBerkas = z.object({
  satuan: z.enum(Object.keys(SATUAN) as [Satuan, ...Satuan[]]).optional(),
  formatAngka: z.enum(["id-ID", "polos"]),
  pemisah: z.enum([",", ";", "\t"]).default(","),
  /** pemetaan nama kolom sumber → nama field Satu Kampus */
  kolom: z.record(z.string(), z.string()).default({}),
});
export const SkemaManifest = z.object({
  versi: z.literal(1),
  berkas: z.record(z.string(), SkemaAturanBerkas),
});
export type Manifest = z.infer<typeof SkemaManifest>;

export type Masalah = {
  tingkat: "galat" | "peringatan";
  berkas: string;
  baris?: number;
  kolom?: string;
  pesan: string;
};
export type LaporanImpor = {
  folder: string;
  berkas: {
    nama: NamaBerkas;
    baris: number;
    satuan?: Satuan;
    formatAngka?: FormatAngka;
  }[];
  masalah: Masalah[];
  lulus: boolean;
};

export class GalatImpor extends Error {
  constructor(public masalah: Masalah[]) {
    const galat = masalah.filter((m) => m.tingkat === "galat");
    super(
      `Impor CSV ditolak: ${galat.length} galat. ` +
        galat
          .slice(0, 5)
          .map(
            (m) =>
              `${m.berkas}${m.baris ? ` baris ${m.baris}` : ""}${m.kolom ? ` kolom ${m.kolom}` : ""}: ${m.pesan}`,
          )
          .join("; "),
    );
  }
}

function urai(
  nama: NamaBerkas,
  teks: string,
  aturan: z.infer<typeof SkemaAturanBerkas>,
  masalah: Masalah[],
): unknown[] {
  const def = BERKAS[nama];
  const kolomDef = def.kolom as Record<string, Tipe>;
  const lapor = (
    pesan: string,
    baris?: number,
    kolom?: string,
    tingkat: Masalah["tingkat"] = "galat",
  ) => masalah.push({ tingkat, berkas: nama, baris, kolom, pesan });

  if (punyaNominal(nama) && !aturan.satuan) {
    lapor(
      'Satuan nominal wajib dinyatakan di manifest ("rupiah", "ribu", "juta", atau "miliar").',
    );
    return [];
  }
  const hasil = Papa.parse<string[]>(teks.replace(/^﻿/, ""), {
    delimiter: aturan.pemisah,
    skipEmptyLines: false,
  });
  for (const e of hasil.errors)
    lapor(`Format CSV: ${e.message}`, e.row != null ? e.row + 1 : undefined);
  const [kepala = [], ...isi] = hasil.data;
  const field = kepala.map((h) => {
    const bersih = h.trim();
    return aturan.kolom[bersih] ?? bersih;
  });
  const perOrang = kepala.filter((h) => KOLOM_PER_ORANG.test(h.trim()));
  if (perOrang.length) {
    lapor(
      `Kolom per orang tidak diterima: ${perOrang.join(", ")}. Satu Kampus hanya menerima agregat.`,
    );
    return [];
  }
  const hilang = Object.keys(kolomDef).filter(
    (k) => !field.includes(k) && !kolomDef[k].endsWith("?"),
  );
  if (hilang.length) {
    lapor(`Kolom wajib tidak ada: ${hilang.join(", ")}.`);
    return [];
  }
  for (const f of field)
    if (!(f in kolomDef))
      lapor(`Kolom "${f}" tidak dikenal, diabaikan.`, 1, f, "peringatan");

  const keluaran: unknown[] = [];
  const terlihat = new Map<string, number>();
  isi.forEach((sel, i) => {
    const baris = i + 2;
    if (sel.every((x) => x.trim() === "")) {
      if (i !== isi.length - 1)
        lapor("Baris kosong, dilewati.", baris, undefined, "peringatan");
      return;
    }
    if (sel.length !== kepala.length) {
      lapor(`Jumlah kolom ${sel.length}, seharusnya ${kepala.length}.`, baris);
      return;
    }
    const obj: Record<string, unknown> = {};
    let rusak = false;
    field.forEach((f, j) => {
      const tipe = kolomDef[f];
      if (!tipe) return;
      const v = sel[j].trim();
      const salah = (pesan: string) => {
        lapor(pesan, baris, f);
        rusak = true;
      };
      if (v === "") {
        if (tipe.endsWith("?") || tipe === "kelompok")
          obj[f] = tipe === "teks?" ? undefined : null;
        else salah("Nilai kosong.");
        return;
      }
      switch (tipe) {
        case "teks":
        case "teks?":
          obj[f] = v;
          break;
        case "boolean":
          if (/^(true|ya|1)$/i.test(v)) obj[f] = true;
          else if (/^(false|tidak|0)$/i.test(v)) obj[f] = false;
          else salah(`"${v}" bukan ya/tidak.`);
          break;
        case "bulat":
        case "kelompok": {
          const h = keBulat(v, aturan.formatAngka);
          if (h.ok) obj[f] = h.nilai;
          else salah(h.pesan);
          break;
        }
        case "rupiah":
        case "rupiah?": {
          const h = keRupiah(v, aturan.satuan as Satuan, aturan.formatAngka);
          if (h.ok) obj[f] = h.nilai;
          else salah(h.pesan);
          break;
        }
      }
    });
    if (rusak) return;
    const cek = (def.skema as ZodType).safeParse(obj);
    if (!cek.success) {
      for (const iss of cek.error.issues)
        lapor(iss.message, baris, iss.path.join(".") || undefined);
      return;
    }
    const k = (def.kunci as (x: unknown) => string)(cek.data);
    const sebelumnya = terlihat.get(k);
    if (sebelumnya) {
      lapor(`Kunci ganda dengan baris ${sebelumnya}.`, baris);
      return;
    }
    terlihat.set(k, baris);
    keluaran.push(cek.data);
  });
  return keluaran;
}

export function konektorCsv(opsi: {
  folder: string;
}): KonektorAkademik &
  KonektorKeuangan & { periksa(berkas?: NamaBerkas[]): LaporanImpor } {
  const folder = path.resolve(opsi.folder);
  const tembolok = new Map<
    NamaBerkas,
    {
      data: unknown[];
      masalah: Masalah[];
      aturan?: z.infer<typeof SkemaAturanBerkas>;
    }
  >();

  function bacaManifest(masalah: Masalah[]): Manifest | null {
    const p = path.join(folder, "manifest.json");
    if (!existsSync(p)) {
      masalah.push({
        tingkat: "galat",
        berkas: "manifest.json",
        pesan: "manifest.json tidak ada di folder impor.",
      });
      return null;
    }
    try {
      return SkemaManifest.parse(
        JSON.parse(readFileSync(p, "utf8").replace(/^﻿/, "")),
      );
    } catch (e) {
      masalah.push({
        tingkat: "galat",
        berkas: "manifest.json",
        pesan: `manifest.json tidak valid: ${e instanceof Error ? e.message : String(e)}`,
      });
      return null;
    }
  }

  function baca(nama: NamaBerkas) {
    const ada = tembolok.get(nama);
    if (ada) return ada;
    const masalah: Masalah[] = [];
    const manifest = bacaManifest(masalah);
    let data: unknown[] = [];
    const aturan = manifest?.berkas[nama];
    if (manifest && !aturan)
      masalah.push({
        tingkat: "galat",
        berkas: nama,
        pesan: `Aturan untuk ${nama} tidak ada di manifest.json.`,
      });
    const p = path.join(folder, nama);
    if (aturan) {
      if (!existsSync(p))
        masalah.push({
          tingkat: "galat",
          berkas: nama,
          pesan: `Berkas ${nama} tidak ditemukan.`,
        });
      else data = urai(nama, readFileSync(p, "utf8"), aturan, masalah);
    }
    const hasil = { data, masalah, aturan };
    tembolok.set(nama, hasil);
    return hasil;
  }

  function ambil<T>(nama: NamaBerkas): T[] {
    const { data, masalah } = baca(nama);
    if (masalah.some((m) => m.tingkat === "galat"))
      throw new GalatImpor(masalah);
    return data as T[];
  }

  return {
    info: {
      jenis: "csv",
      deskripsi: `Impor CSV dari ${path.relative(process.cwd(), folder) || folder}`,
      label: "Simulasi",
    },
    periksa(berkas = DAFTAR_BERKAS) {
      const semua = berkas.map((b) => ({ b, ...baca(b) }));
      const masalah = semua.flatMap((x) => x.masalah);
      // manifest yang sama dilaporkan sekali saja
      const unik = masalah.filter(
        (m, i) =>
          m.berkas !== "manifest.json" ||
          masalah.findIndex((n) => n.pesan === m.pesan) === i,
      );
      return {
        folder,
        berkas: semua.map((x) => ({
          nama: x.b,
          baris: x.data.length,
          satuan: x.aturan?.satuan,
          formatAngka: x.aturan?.formatAngka,
        })),
        masalah: unik,
        lulus: !unik.some((m) => m.tingkat === "galat"),
      };
    },
    unit: async () => ambil<Unit>("unit.csv"),
    prodi: async () => ambil<Prodi>("prodi.csv"),
    tahunAkademik: async () =>
      [
        ...new Set(
          ambil<BarisMahasiswa>("mahasiswa.csv").map((m) => m.tahunAkademik),
        ),
      ].sort(),
    mahasiswa: async (ta) =>
      ambil<BarisMahasiswa>("mahasiswa.csv").filter(
        (m) => m.tahunAkademik === ta,
      ),
    tarif: async (ta) =>
      ambil<BarisTarif>("tarif.csv").filter((t) => t.tahunAkademik === ta),
    keuangan: async (dari, sampai) =>
      ambil<BarisKeuangan>("keuangan.csv").filter(
        (k) => k.tahun >= dari && k.tahun <= sampai,
      ),
    posisi: async () => ambil<Posisi>("posisi.csv"),
  };
}

export { BERKAS as DEFINISI_BERKAS };
