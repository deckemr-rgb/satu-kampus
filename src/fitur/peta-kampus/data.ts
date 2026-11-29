import "server-only";
import { getDb } from "@/lib/db";
import type { Jenjang, Label } from "@/lib/konektor/tipe";
import { muatAkademik, muatKeuangan, snapshotAktif } from "@/lib/snapshot";

type JejakSnapshot = { id: string; label: Label };
type Cacah = { aktif: number; kip: number };
export type Ukt = {
  prodi: string;
  jalur: string;
  kelompok: number | null;
  nilai: number;
  label: Label;
};
export type Bulan = {
  pendapatan: number | null;
  beban: number | null;
  anggaran: number | null;
};
export type KeuanganUnit = Record<number, Bulan[]>;
type AkademikUnit = {
  jenjang: Partial<Record<Jenjang, Cacah>>;
  prodi: { id: string; nama: string; jenjang: Jenjang }[];
  tarif: Ukt[];
};
export type DataPeta = {
  akademik:
    | (JejakSnapshot & {
        tahunMahasiswa: string | null;
        tahunUkt: string | null;
        unit: Record<string, AkademikUnit>;
      })
    | null;
  keuangan: (JejakSnapshot & { unit: Record<string, KeuanganUnit> }) | null;
};

export function muatDataPeta(): DataPeta {
  const db = getDb();
  const snapA = snapshotAktif(db, "akademik");
  const snapK = snapshotAktif(db, "keuangan");
  let akademik: DataPeta["akademik"] = null;
  let keuangan: DataPeta["keuangan"] = null;

  if (snapA) {
    const { mahasiswa, prodi, tarif } = muatAkademik(db, snapA.id);
    const tahunMahasiswa = mahasiswa.at(-1)?.tahunAkademik ?? null;
    const tahunUkt = tarif.at(-1)?.tahunAkademik ?? null;
    const unit: Record<string, AkademikUnit> = Object.create(null);
    for (const p of prodi) {
      unit[p.unitId] ??= {
        jenjang: {},
        prodi: [],
        tarif: [],
      };
      unit[p.unitId].prodi.push({ id: p.id, nama: p.nama, jenjang: p.jenjang });
    }
    for (const m of mahasiswa) {
      if (m.tahunAkademik !== tahunMahasiswa) continue;
      const daerah = unit[m.unitId];
      if (!daerah) continue;
      const jumlah = daerah.jenjang[m.jenjang] ?? { aktif: 0, kip: 0 };
      jumlah.aktif += m.jumlah;
      jumlah.kip += m.jumlahKip;
      daerah.jenjang[m.jenjang] = jumlah;
    }
    const prodiDariId = new Map(prodi.map((p) => [p.id, p]));
    for (const t of tarif) {
      if (t.tahunAkademik !== tahunUkt) continue;
      const p = prodiDariId.get(t.prodiId);
      if (!p) continue;
      unit[p.unitId].tarif.push({
        prodi: p.id,
        jalur: t.jalur,
        kelompok: t.kelompokUkt,
        nilai: t.uktPerSemester,
        label: t.label,
      });
    }
    akademik = {
      id: snapA.id,
      label: snapA.label,
      tahunMahasiswa,
      tahunUkt,
      unit: { ...unit },
    };
  }

  if (snapK) {
    const { keuangan: rows } = muatKeuangan(db, snapK.id);
    const unit: Record<string, KeuanganUnit> = Object.create(null);
    const anggaranTakLengkap = new Set<Bulan>();
    for (const b of rows) {
      unit[b.unitId] ??= {};
      const tahunan = unit[b.unitId];
      tahunan[b.tahun] ??= Array.from({ length: 12 }, () => ({
        pendapatan: null,
        beban: null,
        anggaran: null,
      }));
      const bulan = tahunan[b.tahun][b.bulan - 1];
      bulan[b.jenis] = (bulan[b.jenis] ?? 0) + b.jumlah;
      if (b.jenis !== "beban") continue;
      if (b.anggaran === null) anggaranTakLengkap.add(bulan);
      else bulan.anggaran = (bulan.anggaran ?? 0) + b.anggaran;
    }
    for (const bulan of anggaranTakLengkap) bulan.anggaran = null;
    keuangan = { id: snapK.id, label: snapK.label, unit: { ...unit } };
  }
  return { akademik, keuangan };
}
