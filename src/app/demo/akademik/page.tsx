import { Suspense } from "react";
import { DataAkademik } from "@/fitur/operasional/akademik";
import type { Parameter } from "@/fitur/operasional/tampilan";
import { Kepala } from "@/komponen/ruang-kerja";
import { modul } from "@/lib/menu";

export const metadata = { title: modul.akademik.nama };

export default function Akademik({
  searchParams,
}: {
  searchParams: Parameter;
}) {
  return (
    <>
      <Kepala
        judul={modul.akademik.nama}
        teks="Pantau mahasiswa aktif dan penerima KIP per program studi, jenjang, dan jalur masuk."
        pilihTahun={false}
      />
      <Suspense fallback={<p className="panel">Memuat data akademik…</p>}>
        <DataAkademik searchParams={searchParams} />
      </Suspense>
    </>
  );
}
