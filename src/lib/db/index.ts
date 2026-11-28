import "server-only";
import { bukaDb, type Db } from "./buka";

const g = globalThis as unknown as { __satuKampusDb?: Db };

/** Satu koneksi lazy per proses server. */
export function getDb(): Db {
  g.__satuKampusDb ??= bukaDb();
  return g.__satuKampusDb;
}

export type { Db } from "./buka";
