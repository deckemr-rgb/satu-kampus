import { connection } from "next/server";
import { getDb } from "@/lib/db";
import type { BarisMahasiswa } from "@/lib/konektor/tipe";
import { rute } from "@/lib/menu";
import { muatAkademik, snapshotAktif } from "@/lib/snapshot";
import {
  DataKosong,
  type Metrik,
  opsiUnit,
  type Parameter,
  pilihFilter,
  TampilanData,
} from "./tampilan";

const METRIK: Metrik[] = [
  {
    nama: "Mahasiswa aktif",
    format: "jumlah",
    rumus: "Jumlah mahasiswa dari baris agregat dalam satu tahun akademik.",
  },
  {
    nama: "Penerima KIP",
    format: "jumlah",
    rumus: "Jumlah penerima KIP yang termasuk dalam total mahasiswa aktif.",
  },
  {
    nama: "Proporsi penerima KIP",
    format: "persen",
    rumus: "Jumlah penerima KIP dibagi jumlah mahasiswa aktif, dikalikan 100%.",
  },
];

function ukur(baris: BarisMahasiswa[]) {
  const aktif = baris.reduce((total, b) => total + b.jumlah, 0);
  const kip = baris.reduce((total, b) => total + b.jumlahKip, 0);
  return [aktif, kip, aktif > 0 ? (100 * kip) / aktif : null];
}

export async function DataAkademik({
  searchParams,
}: {
  searchParams: Parameter;
}) {
  await connection();
  const q = await searchParams;
  const db = getDb();
  const snapshot = snapshotAktif(db, "akademik");
  if (!snapshot) return <DataKosong adaSnapshot={false} />;

  const { mahasiswa, unit, prodi } = muatAkademik(db, snapshot.id);
  if (!mahasiswa.length) return <DataKosong adaSnapshot />;
  const namaUnit = new Map(unit.map((u) => [u.id, u.nama]));
  const perProdi = new Map(prodi.map((p) => [p.id, p]));
  const tahunOpsi = [...new Set(mahasiswa.map((m) => m.tahunAkademik))]
    .sort()
    .reverse()
    .map((nilai) => ({ nilai, nama: nilai }));
  const tahun = pilihFilter("Tahun akademik", tahunOpsi, q.tahun);
  const unitFilter = pilihFilter(
    "Unit akademik",
    [
      { nilai: "", nama: "Semua unit" },
      ...opsiUnit(
        mahasiswa.map((m) => m.unitId),
        namaUnit,
      ),
    ],
    q.unit,
  );
  const jenjang = pilihFilter(
    "Jenjang",
    [
      { nilai: "", nama: "Semua jenjang" },
      ...opsiUnit(
        mahasiswa.map((m) => m.jenjang),
        new Map(),
      ),
    ],
    q.jenjang,
  );
  const jalur = pilihFilter(
    "Jalur masuk",
    [
      { nilai: "", nama: "Semua jalur" },
      ...opsiUnit(
        mahasiswa.map((m) => m.jalur),
        new Map(),
      ),
    ],
    q.jalur,
  );
  const dipilih = mahasiswa.filter(
    (m) =>
      m.tahunAkademik === tahun.nilai &&
      (!unitFilter.nilai || m.unitId === unitFilter.nilai) &&
      (!jenjang.nilai || m.jenjang === jenjang.nilai) &&
      (!jalur.nilai || m.jalur === jalur.nilai),
  );
  const baris = Array.from(
    Map.groupBy(dipilih, (m) => m.prodiId),
    ([id, isi]) => {
      const p = perProdi.get(id);
      return {
        id,
        nama: p
          ? `${p.nama} · ${p.jenjang} · ${namaUnit.get(p.unitId) ?? p.unitId}`
          : id,
        nilai: ukur(isi),
      };
    },
  ).sort((a, b) => a.nama.localeCompare(b.nama, "id"));

  return (
    <TampilanData
      href={rute.akademik}
      filter={{ tahun, unit: unitFilter, jenjang, jalur }}
      snapshot={snapshot}
      cakupan={`TA ${tahun.nilai} · ${namaUnit.get(unitFilter.nilai) ?? "Semua unit"} · ${jenjang.nilai || "Semua jenjang"} · ${jalur.nilai || "Semua jalur"}`}
      judulTabel="Mahasiswa aktif per program studi"
      namaBaris="Program studi"
      metrik={METRIK}
      total={ukur(dipilih)}
      baris={baris}
    />
  );
}
