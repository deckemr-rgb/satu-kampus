// Membuka SQLite dengan aturan koneksi proyek. Dipakai lewat src/lib/db (server-only) dan skrip/tes.
import { mkdirSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as skema from "./skema";

export type Db = ReturnType<typeof bukaDb>;

export const BERKAS_DB_BAWAAN = path.join("data", "satu-kampus.db");

export function bukaDb(
  berkas: string = process.env.DB_PATH ?? BERKAS_DB_BAWAAN,
) {
  if (berkas !== ":memory:")
    mkdirSync(path.dirname(path.resolve(/*turbopackIgnore: true*/ berkas)), {
      recursive: true,
    });
  const sqlite = new Database(berkas);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("busy_timeout = 5000");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle({ client: sqlite, schema: skema });
  migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  return db;
}
