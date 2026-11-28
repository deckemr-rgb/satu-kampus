// Pabrik konektor per domain berdasarkan env. Kode di src/app dan src/fitur tidak memanggil
// implementasi secara langsung.
import path from "node:path";
import { konektorCsv } from "./csv";
import { konektorDummy } from "./dummy";
import { jenisKonektor } from "./pilihan";
import { konektorRest } from "./rest";
import type { KonektorAkademik, KonektorKeuangan } from "./tipe";

type Env = Record<string, string | undefined>;

function buat(jenis: ReturnType<typeof jenisKonektor>, env: Env) {
  switch (jenis) {
    case "dummy":
      return konektorDummy();
    case "csv":
      return konektorCsv({
        folder: env.CSV_FOLDER ?? path.join("data", "impor"),
      });
    case "rest":
      return konektorRest({
        baseUrl: env.REST_BASE_URL ?? "",
        apiKey: env.REST_API_KEY ?? "",
        env,
      });
    case "sql":
      throw new Error("Konektor SqlReadOnly belum tersedia (tahap S6).");
  }
}

export function konektorAkademik(env: Env = process.env): KonektorAkademik {
  return buat(jenisKonektor("akademik", env), env);
}

export function konektorKeuangan(env: Env = process.env): KonektorKeuangan {
  return buat(jenisKonektor("keuangan", env), env);
}
