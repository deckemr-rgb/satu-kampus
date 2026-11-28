import { describe, expect, it } from "vitest";
import { isiDbDummy, WAKTU_SEED } from "@/data/seed/isi-db";
import { bukaDb } from "@/lib/db/buka";
import * as s from "@/lib/db/skema";
import { konektorDummy } from "@/lib/konektor/dummy";
import {
  daftarSnapshot,
  jsonKanonik,
  muatDataBasis,
  simpanSnapshot,
  snapshotAktif,
  tarikAkademik,
  tarikKeuangan,
} from ".";

describe("snapshot", () => {
  it("isi yang dimuat dari database sama persis dengan hasil tarik konektor", async () => {
    const db = bukaDb(":memory:");
    await isiDbDummy(db);
    const k = konektorDummy();
    const muat = muatDataBasis(db);
    expect(muat).not.toBeNull();
    const { data, snapshotIds } = muat as NonNullable<typeof muat>;
    const a = await tarikAkademik(k);
    const f = await tarikKeuangan(k);
    expect(
      jsonKanonik({
        unit: data.unit,
        prodi: data.prodi,
        mahasiswa: data.mahasiswa,
        tarif: data.tarif,
      }),
    ).toBe(jsonKanonik(a));
    expect(jsonKanonik({ keuangan: data.keuangan, posisi: data.posisi })).toBe(
      jsonKanonik(f),
    );
    expect(snapshotIds).toHaveLength(2);
  });

  it("isi sama tidak membuat snapshot baru; isi berbeda membuat snapshot baru yang aktif; audit tercatat", async () => {
    const db = bukaDb(":memory:");
    const awal = await isiDbDummy(db);
    const ulang = await isiDbDummy(db, "2026-11-27T00:00:00.000Z");
    expect(ulang.keuangan).toMatchObject({ id: awal.keuangan.id, baru: false });

    const k = konektorDummy();
    const isi = await tarikKeuangan(k);
    isi.posisi = isi.posisi.map((p) => ({ ...p, kas: p.kas + 1 }));
    const baru = simpanSnapshot(db, {
      domain: "keuangan",
      info: k.info,
      waktu: "2026-11-28T00:00:00.000Z",
      aktor: "uji",
      isi,
    });
    expect(baru.baru).toBe(true);
    expect(snapshotAktif(db, "keuangan")?.id).toBe(baru.id);
    expect(
      daftarSnapshot(db).filter((x) => x.domain === "keuangan"),
    ).toHaveLength(2);
    expect(snapshotAktif(db, "akademik")?.waktuTarik).toBe(WAKTU_SEED);

    const audit = db.select().from(s.audit).all();
    expect(audit.map((a) => a.aksi)).toEqual([
      "snapshot-tarik",
      "snapshot-tarik",
      "snapshot-aktifkan-ulang",
      "snapshot-aktifkan-ulang",
      "snapshot-tarik",
    ]);
  });

  it("data dengan rujukan rusak ditolak dan snapshot aktif sebelumnya tetap", async () => {
    const db = bukaDb(":memory:");
    const awal = await isiDbDummy(db);
    const k = konektorDummy();
    const isi = await tarikAkademik(k);
    isi.mahasiswa = [
      { ...isi.mahasiswa[0], prodiId: "prodi-tidak-ada" },
      ...isi.mahasiswa.slice(1),
    ];
    expect(() =>
      simpanSnapshot(db, {
        domain: "akademik",
        info: k.info,
        waktu: WAKTU_SEED,
        aktor: "uji",
        isi,
      }),
    ).toThrow(/tidak ada/);
    expect(snapshotAktif(db, "akademik")?.id).toBe(awal.akademik.id);
  });

  it("galat di tengah transaksi membatalkan seluruh snapshot", async () => {
    const db = bukaDb(":memory:");
    const awal = await isiDbDummy(db);
    const k = konektorDummy();
    const isi = await tarikKeuangan(k);
    // Kunci ganda melanggar kunci primer di tengah penyisipan.
    isi.keuangan = [
      ...isi.keuangan,
      { ...isi.keuangan[isi.keuangan.length - 1], jumlah: 1 },
    ];
    expect(() =>
      simpanSnapshot(db, {
        domain: "keuangan",
        info: k.info,
        waktu: WAKTU_SEED,
        aktor: "uji",
        isi,
      }),
    ).toThrow();
    expect(snapshotAktif(db, "keuangan")?.id).toBe(awal.keuangan.id);
    expect(daftarSnapshot(db)).toHaveLength(2);
  });
});
