import { connection } from "next/server";
import { Suspense } from "react";
import { muatDataPeta } from "@/fitur/peta-kampus/data";
import { RuangPeta } from "@/fitur/peta-kampus/ruang-peta";
import { Kepala } from "@/komponen/ruang-kerja";
import { modul } from "@/lib/menu";
import "./peta-kampus.css";

export const metadata = { title: modul.peta.nama };

async function PetaDenganData() {
  await connection();
  return <RuangPeta data={muatDataPeta()} />;
}

export default function HalamanPetaKampus() {
  return (
    <>
      <Kepala
        judul="Peta Kampus UGM"
        teks="Pilih gedung untuk membuka data akademik, keuangan, dan kinerja."
        pilihTahun={false}
      />
      <Suspense fallback={<p className="panel">Memuat peta kampus…</p>}>
        <PetaDenganData />
      </Suspense>
    </>
  );
}
