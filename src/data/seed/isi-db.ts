// Isi database dari konektor Dummy lewat jalur snapshot yang sama dengan konektor lain.
import type { Db } from "@/lib/db/buka";
import { konektorDummy } from "@/lib/konektor/dummy";
import { simpanSnapshot, tarikAkademik, tarikKeuangan } from "@/lib/snapshot";

/** Waktu tarik tetap untuk seed agar dump kanonik deterministik. */
export const WAKTU_SEED = "2026-11-26T00:00:00.000Z";

export async function isiDbDummy(db: Db, waktu = WAKTU_SEED) {
  const k = konektorDummy();
  const akademik = simpanSnapshot(db, {
    domain: "akademik",
    info: k.info,
    waktu,
    aktor: "seed",
    isi: await tarikAkademik(k),
  });
  const keuangan = simpanSnapshot(db, {
    domain: "keuangan",
    info: k.info,
    waktu,
    aktor: "seed",
    isi: await tarikKeuangan(k),
  });
  return { akademik, keuangan };
}
