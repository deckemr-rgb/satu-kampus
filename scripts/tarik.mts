// npm run data:tarik — tarik snapshot baru dari konektor yang dipilih di env
// (KONEKTOR_AKADEMIK, KONEKTOR_KEUANGAN). Contoh: $env:KONEKTOR_KEUANGAN='csv'; npm run data:tarik
import { bukaDb } from "@/lib/db/buka";
import { GalatImpor } from "@/lib/konektor/csv";
import { konektorAkademik, konektorKeuangan } from "@/lib/konektor/pabrik";
import { simpanSnapshot, tarikAkademik, tarikKeuangan } from "@/lib/snapshot";

const db = bukaDb();
const waktu = new Date().toISOString();
try {
  const a = konektorAkademik();
  const ha = simpanSnapshot(db, {
    domain: "akademik",
    info: a.info,
    waktu,
    aktor: "admin-data",
    isi: await tarikAkademik(a),
  });
  console.log(
    `akademik (${a.info.jenis}): ${ha.id} ${ha.baru ? "baru" : "sama dengan snapshot lama, diaktifkan ulang"}`,
  );
  const k = konektorKeuangan();
  const hk = simpanSnapshot(db, {
    domain: "keuangan",
    info: k.info,
    waktu,
    aktor: "admin-data",
    isi: await tarikKeuangan(k),
  });
  console.log(
    `keuangan (${k.info.jenis}): ${hk.id} ${hk.baru ? "baru" : "sama dengan snapshot lama, diaktifkan ulang"}`,
  );
} catch (e) {
  if (e instanceof GalatImpor) {
    console.error(e.message);
    for (const m of e.masalah)
      console.error(
        `  [${m.tingkat}] ${m.berkas}${m.baris ? `:${m.baris}` : ""}${m.kolom ? ` (${m.kolom})` : ""} ${m.pesan}`,
      );
    process.exitCode = 1;
  } else throw e;
} finally {
  db.$client.close();
}
