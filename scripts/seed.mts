// npm run db:seed — kosongkan database lalu isi dengan data dummy berbenih.
import { rmSync } from "node:fs";
import { isiDbDummy } from "@/data/seed/isi-db";
import { BERKAS_DB_BAWAAN, bukaDb } from "@/lib/db/buka";
import { dumpKanonik, sha256 } from "@/lib/snapshot";

const berkas = process.env.DB_PATH ?? BERKAS_DB_BAWAAN;
for (const f of [berkas, `${berkas}-wal`, `${berkas}-shm`])
  rmSync(f, { force: true });
const mulai = performance.now();
const db = bukaDb(berkas);
const hasil = await isiDbDummy(db);
const dump = dumpKanonik(db);
db.$client.close();
console.log(
  `Database ${berkas} diisi dalam ${Math.round(performance.now() - mulai)} ms.`,
);
for (const [domain, h] of Object.entries(hasil))
  console.log(`  ${domain}: ${h.id} (${h.jumlahBaris} baris)`);
console.log(`  SHA-256 dump kanonik: ${sha256(dump)}`);
