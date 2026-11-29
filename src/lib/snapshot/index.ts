// Tarik data dari konektor → validasi Zod → snapshot berjejak (satu transaksi) → aktifkan → audit.
// Snapshot dengan hash isi yang sama tidak diduplikasi; snapshot itu diaktifkan kembali.
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/lib/db/buka";
import * as s from "@/lib/db/skema";
import {
  type AkademikConnector,
  type DataBasis,
  type Domain,
  type InfoKonektor,
  type KeuanganConnector,
  type Label,
  SkemaBarisKeuangan,
  SkemaBarisMahasiswa,
  SkemaBarisTarif,
  SkemaPosisi,
  SkemaProdi,
  SkemaUnit,
} from "@/lib/konektor/tipe";
import {
  bersihkan,
  type IsiAkademik,
  type IsiKeuangan,
  jsonKanonik,
  sha256,
  urutkanAkademik,
  urutkanKeuangan,
} from "./kanonik";

export * from "./kanonik";

export const RENTANG_KEUANGAN = { dari: 2023, sampai: 2025 } as const;

export async function tarikAkademik(
  k: AkademikConnector,
): Promise<IsiAkademik> {
  const [unit, prodi, daftarTa] = await Promise.all([
    k.unit(),
    k.prodi(),
    k.tahunAkademik(),
  ]);
  const perTa = await Promise.all(
    daftarTa.map(
      async (ta) => [await k.mahasiswa(ta), await k.tarif(ta)] as const,
    ),
  );
  return urutkanAkademik(
    bersihkan({
      unit: z.array(SkemaUnit).parse(unit),
      prodi: z.array(SkemaProdi).parse(prodi),
      mahasiswa: z.array(SkemaBarisMahasiswa).parse(perTa.flatMap(([m]) => m)),
      tarif: z.array(SkemaBarisTarif).parse(perTa.flatMap(([, t]) => t)),
    }),
  );
}

export async function tarikKeuangan(
  k: KeuanganConnector,
  rentang: { dari: number; sampai: number } = RENTANG_KEUANGAN,
): Promise<IsiKeuangan> {
  const [keuangan, posisi] = await Promise.all([
    k.keuangan(rentang.dari, rentang.sampai),
    k.posisi(),
  ]);
  return urutkanKeuangan(
    bersihkan({
      keuangan: z.array(SkemaBarisKeuangan).parse(keuangan),
      posisi: z.array(SkemaPosisi).parse(posisi),
    }),
  );
}

export function periksaRujukan(a: IsiAkademik) {
  const unit = new Set(a.unit.map((u) => u.id));
  const prodi = new Map(a.prodi.map((p) => [p.id, p]));
  for (const p of a.prodi)
    if (!unit.has(p.unitId))
      throw new Error(`Prodi ${p.id}: unit ${p.unitId} tidak ada`);
  for (const m of a.mahasiswa) {
    const p = prodi.get(m.prodiId);
    if (!p) throw new Error(`Mahasiswa: prodi ${m.prodiId} tidak ada`);
    if (p.unitId !== m.unitId || p.jenjang !== m.jenjang)
      throw new Error(
        `Mahasiswa ${m.prodiId}: unit/jenjang tidak cocok dengan data prodi`,
      );
  }
}

const UKURAN_POTONGAN = 500;
function sisipkan<T>(
  tx: Parameters<Parameters<Db["transaction"]>[0]>[0],
  tabel: Parameters<Db["insert"]>[0],
  baris: T[],
) {
  for (let i = 0; i < baris.length; i += UKURAN_POTONGAN) {
    tx.insert(tabel)
      .values(baris.slice(i, i + UKURAN_POTONGAN) as never)
      .run();
  }
}

export type HasilSimpan = {
  id: string;
  baru: boolean;
  hash: string;
  jumlahBaris: number;
};

export function simpanSnapshot(
  db: Db,
  arg: {
    domain: Domain;
    info: InfoKonektor;
    waktu: string;
    aktor: string;
    isi: IsiAkademik | IsiKeuangan;
    label?: Label;
    keterangan?: string;
  },
): HasilSimpan {
  const hash = sha256(jsonKanonik(arg.isi));
  const id = `${arg.domain}-${hash.slice(0, 12)}`;
  if (arg.domain === "akademik") periksaRujukan(arg.isi as IsiAkademik);
  const jumlahBaris = Object.values(arg.isi).reduce(
    (a, xs: unknown[]) => a + xs.length,
    0,
  );
  return db.transaction((tx) => {
    const ada = tx
      .select({ id: s.snapshot.id })
      .from(s.snapshot)
      .where(eq(s.snapshot.id, id))
      .get();
    tx.update(s.snapshot)
      .set({ aktif: false })
      .where(eq(s.snapshot.domain, arg.domain))
      .run();
    if (ada) {
      tx.update(s.snapshot)
        .set({ aktif: true })
        .where(eq(s.snapshot.id, id))
        .run();
    } else {
      tx.insert(s.snapshot)
        .values({
          id,
          domain: arg.domain,
          konektor: arg.info.jenis,
          waktuTarik: arg.waktu,
          label: arg.label ?? arg.info.label,
          hashIsi: hash,
          jumlahBaris,
          aktif: true,
          keterangan: arg.keterangan ?? arg.info.deskripsi,
        })
        .run();
      if (arg.domain === "akademik") {
        const a = arg.isi as IsiAkademik;
        sisipkan(
          tx,
          s.unit,
          a.unit.map((u) => ({
            snapshotId: id,
            id: u.id,
            nama: u.nama,
            jenis: u.jenis,
            induk: u.induk ?? null,
          })),
        );
        sisipkan(
          tx,
          s.prodi,
          a.prodi.map((p) => ({ snapshotId: id, ...p })),
        );
        sisipkan(
          tx,
          s.mahasiswaAgregat,
          a.mahasiswa.map((m) => ({
            snapshotId: id,
            ...m,
            kelompokUkt: m.kelompokUkt ?? 0,
          })),
        );
        sisipkan(
          tx,
          s.tarif,
          a.tarif.map((t) => ({
            snapshotId: id,
            ...t,
            kelompokUkt: t.kelompokUkt ?? 0,
          })),
        );
      } else {
        const k = arg.isi as IsiKeuangan;
        sisipkan(
          tx,
          s.keuanganBulanan,
          k.keuangan.map((b) => ({ snapshotId: id, ...b })),
        );
        sisipkan(
          tx,
          s.posisiKeuangan,
          k.posisi.map((p) => ({ snapshotId: id, ...p })),
        );
      }
    }
    tx.insert(s.audit)
      .values({
        waktu: arg.waktu,
        aktor: arg.aktor,
        aksi: ada ? "snapshot-aktifkan-ulang" : "snapshot-tarik",
        objek: id,
        rincian: { konektor: arg.info.jenis, hash, jumlahBaris },
      })
      .run();
    return { id, baru: !ada, hash, jumlahBaris };
  });
}

export function daftarSnapshot(db: Db) {
  return db
    .select()
    .from(s.snapshot)
    .orderBy(asc(s.snapshot.domain), desc(s.snapshot.waktuTarik))
    .all();
}

export function snapshotAktif(db: Db, domain: Domain) {
  return db
    .select()
    .from(s.snapshot)
    .where(and(eq(s.snapshot.domain, domain), eq(s.snapshot.aktif, true)))
    .get();
}

const kelompok = (k: number) => (k === 0 ? null : (k as 1));

export function muatUnit(db: Db, snapshotId: string): IsiAkademik["unit"] {
  return db
    .select()
    .from(s.unit)
    .where(eq(s.unit.snapshotId, snapshotId))
    .all()
    .map(({ snapshotId: _, induk, ...u }) =>
      induk == null ? u : { ...u, induk },
    );
}

export function muatAkademik(db: Db, snapshotId: string): IsiAkademik {
  return urutkanAkademik({
    unit: muatUnit(db, snapshotId),
    prodi: db
      .select()
      .from(s.prodi)
      .where(eq(s.prodi.snapshotId, snapshotId))
      .all()
      .map(({ snapshotId: _, ...p }) => p),
    mahasiswa: db
      .select()
      .from(s.mahasiswaAgregat)
      .where(eq(s.mahasiswaAgregat.snapshotId, snapshotId))
      .all()
      .map(({ snapshotId: _, ...m }) => ({
        ...m,
        jenjang: m.jenjang as "S1",
        kelompokUkt: kelompok(m.kelompokUkt),
      })),
    tarif: db
      .select()
      .from(s.tarif)
      .where(eq(s.tarif.snapshotId, snapshotId))
      .all()
      .map(({ snapshotId: _, ...t }) => ({
        ...t,
        jenjang: t.jenjang as "S1",
        kelompokUkt: kelompok(t.kelompokUkt),
      })),
  });
}

export function muatKeuangan(db: Db, snapshotId: string): IsiKeuangan {
  return urutkanKeuangan({
    keuangan: db
      .select()
      .from(s.keuanganBulanan)
      .where(eq(s.keuanganBulanan.snapshotId, snapshotId))
      .all()
      .map(({ snapshotId: _, ...b }) => b),
    posisi: db
      .select()
      .from(s.posisiKeuangan)
      .where(eq(s.posisiKeuangan.snapshotId, snapshotId))
      .all()
      .map(({ snapshotId: _, ...p }) => p),
  });
}

/** DataBasis dari snapshot aktif kedua domain, beserta id snapshot yang dipakai. */
export function muatDataBasis(db: Db): {
  data: DataBasis;
  snapshotIds: string[];
  labelSnapshot: Record<Domain, Label>;
} | null {
  const a = snapshotAktif(db, "akademik");
  const k = snapshotAktif(db, "keuangan");
  if (!a || !k) return null;
  return {
    data: { ...muatAkademik(db, a.id), ...muatKeuangan(db, k.id) },
    snapshotIds: [a.id, k.id],
    labelSnapshot: { akademik: a.label, keuangan: k.label },
  };
}

/** Dump kanonik seluruh tabel: baris diurutkan menurut kunci primer, kunci objek terurut. */
export function dumpKanonik(db: Db): string {
  const tabel: Record<string, unknown[]> = {};
  for (const [nama, pk] of s.TABEL_DUMP) {
    const urutan = pk.map((k) => `"${k}"`).join(", ");
    tabel[nama] = db.all(sql.raw(`select * from "${nama}" order by ${urutan}`));
  }
  return jsonKanonik(tabel);
}
