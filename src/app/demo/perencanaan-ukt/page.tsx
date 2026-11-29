import { connection } from "next/server";
import { Suspense } from "react";
import { lokasi } from "@/fitur/peta-kampus/lokasi";
import { PerencanaanUKT } from "@/fitur/skenario";
import { muatPendanaan } from "@/fitur/ukt/aksi-pendanaan";
import { PILIHAN_PENDANAAN_AWAL } from "@/fitur/ukt/pilihan-pendanaan";
import { ProyeksiPendanaan } from "@/fitur/ukt/proyeksi-pendanaan";
import { susunSebaranUKT } from "@/fitur/ukt/sebaran";
import { SebaranUkt } from "@/fitur/ukt/sebaran-ukt";
import { getDb } from "@/lib/db";
import { modul } from "@/lib/menu";
import { muatAkademik, snapshotAktif } from "@/lib/snapshot";
import "./sebaran-ukt.css";
import "./pendanaan-ukt.css";
import "./subsidi-silang.css";

export const metadata = { title: modul.ukt.nama };

async function PetaSebaranUkt() {
  await connection();
  const db = getDb();
  const snapshot = snapshotAktif(db, "akademik");
  if (!snapshot) return <SebaranUkt data={[]} />;

  const { mahasiswa, tarif, unit } = muatAkademik(db, snapshot.id);
  const lokasiAkademik = lokasi
    .filter((l) => l.jenis !== "Rektorat")
    .map((l) => ({
      id: l.id,
      nama: l.nama,
      kode: l.singkat,
    }));
  const tambahan = unit
    .filter(
      (u) =>
        (u.jenis === "fakultas" || u.jenis === "sekolah") &&
        !lokasiAkademik.some((l) => l.id === u.id),
    )
    .map((u) => ({ id: u.id, nama: u.nama, kode: u.id }));
  const unitPeta = [...lokasiAkademik, ...tambahan].sort((a, b) =>
    a.nama.localeCompare(b.nama, "id"),
  );
  return (
    <SebaranUkt
      snapshot={snapshot.id}
      data={susunSebaranUKT(mahasiswa, tarif, unitPeta, snapshot.label)}
    />
  );
}

async function DataProyeksi() {
  await connection();
  const awal = await muatPendanaan(PILIHAN_PENDANAAN_AWAL);
  return <ProyeksiPendanaan awal={awal} />;
}

export default function HalamanPerencanaanUkt() {
  return (
    <PerencanaanUKT
      proyeksi={
        <Suspense
          fallback={<p className="panel">Memuat proyeksi pendanaan…</p>}
        >
          <DataProyeksi />
        </Suspense>
      }
    >
      <Suspense fallback={<p className="panel">Memuat peta sebaran UKT…</p>}>
        <PetaSebaranUkt />
      </Suspense>
    </PerencanaanUKT>
  );
}
