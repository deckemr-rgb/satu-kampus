// Pemeriksa skema: tidak ada kolom per orang; setiap tabel data terikat snapshot.
import { describe, expect, it } from "vitest";
import { KOLOM_PER_ORANG } from "@/lib/konektor/tipe";
import { bukaDb } from "./buka";

describe("skema database", () => {
  const db = bukaDb(":memory:");
  const tabel = db
    .all<{ name: string }>(
      "select name from sqlite_master where type = 'table' and name not like '\\_\\_%' escape '\\' and name not like 'sqlite_%'",
    )
    .map((t) => t.name);
  const kolom = (t: string) =>
    db.all<{ name: string }>(`pragma table_info("${t}")`).map((k) => k.name);

  it("memuat tabel S1b", () => {
    expect(tabel.sort()).toEqual(
      [
        "audit",
        "keuangan_bulanan",
        "mahasiswa_agregat",
        "posisi_keuangan",
        "prodi",
        "snapshot",
        "tarif",
        "unit",
      ].sort(),
    );
  });

  it("tidak ada kolom yang menyimpan identitas per orang", () => {
    for (const t of tabel)
      for (const k of kolom(t))
        expect(KOLOM_PER_ORANG.test(k), `${t}.${k}`).toBe(false);
  });

  it("setiap tabel data menyimpan snapshot_id", () => {
    for (const t of tabel.filter((x) => !["snapshot", "audit"].includes(x)))
      expect(kolom(t), t).toContain("snapshot_id");
  });

  it("pola kolom per orang mengenali nama umum", () => {
    for (const k of [
      "nim",
      "NIK",
      "nama_mahasiswa",
      "email",
      "no_hp",
      "tanggal_lahir",
    ])
      expect(KOLOM_PER_ORANG.test(k)).toBe(true);
    for (const k of ["jumlah", "prodiId", "nama", "unitId"])
      expect(KOLOM_PER_ORANG.test(k)).toBe(false);
  });
});
