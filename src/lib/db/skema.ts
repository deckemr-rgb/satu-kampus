// Skema SQLite (Drizzle). Setiap tabel data menyimpan snapshot_id. Hanya agregat; tidak ada kolom per orang.
// Kelompok UKT disimpan 0 untuk "tidak berlaku" (pascasarjana, IUP) agar bisa menjadi bagian kunci primer.
import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const snapshot = sqliteTable(
  "snapshot",
  {
    id: text("id").primaryKey(),
    domain: text("domain", { enum: ["akademik", "keuangan"] }).notNull(),
    konektor: text("konektor").notNull(),
    waktuTarik: text("waktu_tarik").notNull(),
    label: text("label", {
      enum: ["Resmi", "Estimasi", "Simulasi", "Asumsi"],
    }).notNull(),
    hashIsi: text("hash_isi").notNull(),
    jumlahBaris: integer("jumlah_baris").notNull(),
    aktif: integer("aktif", { mode: "boolean" }).notNull().default(false),
    keterangan: text("keterangan"),
  },
  (t) => [
    uniqueIndex("snapshot_domain_hash").on(t.domain, t.hashIsi),
    index("snapshot_domain_aktif").on(t.domain, t.aktif),
  ],
);

const snapshotId = () =>
  text("snapshot_id")
    .notNull()
    .references(() => snapshot.id, { onDelete: "cascade" });

export const unit = sqliteTable(
  "unit",
  {
    snapshotId: snapshotId(),
    id: text("id").notNull(),
    nama: text("nama").notNull(),
    jenis: text("jenis", {
      enum: ["fakultas", "sekolah", "direktorat", "entitas-anak", "rs"],
    }).notNull(),
    induk: text("induk"),
  },
  (t) => [primaryKey({ columns: [t.snapshotId, t.id] })],
);

export const prodi = sqliteTable(
  "prodi",
  {
    snapshotId: snapshotId(),
    id: text("id").notNull(),
    nama: text("nama").notNull(),
    unitId: text("unit_id").notNull(),
    jenjang: text("jenjang", {
      enum: ["SV", "S1", "S2", "S3", "Profesi", "Spesialis"],
    }).notNull(),
    iup: integer("iup", { mode: "boolean" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.snapshotId, t.id] })],
);

export const mahasiswaAgregat = sqliteTable(
  "mahasiswa_agregat",
  {
    snapshotId: snapshotId(),
    tahunAkademik: text("tahun_akademik").notNull(),
    prodiId: text("prodi_id").notNull(),
    unitId: text("unit_id").notNull(),
    jenjang: text("jenjang").notNull(),
    jalur: text("jalur").notNull(),
    kelompokUkt: integer("kelompok_ukt").notNull(),
    angkatan: integer("angkatan").notNull(),
    jumlah: integer("jumlah").notNull(),
    jumlahKip: integer("jumlah_kip").notNull(),
  },
  (t) => [
    primaryKey({
      columns: [
        t.snapshotId,
        t.tahunAkademik,
        t.prodiId,
        t.jalur,
        t.kelompokUkt,
        t.angkatan,
      ],
    }),
    check("mhs_kelompok", sql`${t.kelompokUkt} between 0 and 6`),
    check("mhs_kip", sql`${t.jumlahKip} between 0 and ${t.jumlah}`),
  ],
);

export const tarif = sqliteTable(
  "tarif",
  {
    snapshotId: snapshotId(),
    tahunAkademik: text("tahun_akademik").notNull(),
    prodiId: text("prodi_id").notNull(),
    jenjang: text("jenjang").notNull(),
    jalur: text("jalur").notNull(),
    kelompokUkt: integer("kelompok_ukt").notNull(),
    uktPerSemester: integer("ukt_per_semester").notNull(),
    ipi: integer("ipi").notNull(),
    bkt: integer("bkt"),
    uktKipPerSemester: integer("ukt_kip_per_semester"),
    label: text("label", {
      enum: ["Resmi", "Estimasi", "Simulasi", "Asumsi"],
    }).notNull(),
  },
  (t) => [
    primaryKey({
      columns: [
        t.snapshotId,
        t.tahunAkademik,
        t.prodiId,
        t.jalur,
        t.kelompokUkt,
      ],
    }),
    check("tarif_kelompok", sql`${t.kelompokUkt} between 0 and 6`),
  ],
);

export const keuanganBulanan = sqliteTable(
  "keuangan_bulanan",
  {
    snapshotId: snapshotId(),
    unitId: text("unit_id").notNull(),
    tahun: integer("tahun").notNull(),
    bulan: integer("bulan").notNull(),
    jenis: text("jenis", { enum: ["pendapatan", "beban"] }).notNull(),
    kategori: text("kategori").notNull(),
    jumlah: integer("jumlah").notNull(),
    anggaran: integer("anggaran"),
  },
  (t) => [
    primaryKey({
      columns: [t.snapshotId, t.unitId, t.tahun, t.bulan, t.jenis, t.kategori],
    }),
    check("keu_bulan", sql`${t.bulan} between 1 and 12`),
  ],
);

export const posisiKeuangan = sqliteTable(
  "posisi_keuangan",
  {
    snapshotId: snapshotId(),
    tanggal: text("tanggal").notNull(),
    kas: integer("kas").notNull(),
    investasiJangkaPendek: integer("investasi_jangka_pendek").notNull(),
    danaAbadi: integer("dana_abadi").notNull(),
    label: text("label", {
      enum: ["Resmi", "Estimasi", "Simulasi", "Asumsi"],
    }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.snapshotId, t.tanggal] })],
);

export const audit = sqliteTable("audit", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  waktu: text("waktu").notNull(),
  aktor: text("aktor").notNull(),
  aksi: text("aksi").notNull(),
  objek: text("objek").notNull(),
  rincian: text("rincian", { mode: "json" }),
});

/** Tabel beserta kolom kunci primer, untuk dump kanonik. */
export const TABEL_DUMP = [
  ["snapshot", ["id"]],
  ["unit", ["snapshot_id", "id"]],
  ["prodi", ["snapshot_id", "id"]],
  [
    "mahasiswa_agregat",
    [
      "snapshot_id",
      "tahun_akademik",
      "prodi_id",
      "jalur",
      "kelompok_ukt",
      "angkatan",
    ],
  ],
  [
    "tarif",
    ["snapshot_id", "tahun_akademik", "prodi_id", "jalur", "kelompok_ukt"],
  ],
  [
    "keuangan_bulanan",
    ["snapshot_id", "unit_id", "tahun", "bulan", "jenis", "kategori"],
  ],
  ["posisi_keuangan", ["snapshot_id", "tanggal"]],
  ["audit", ["id"]],
] as const;
