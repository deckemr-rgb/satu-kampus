import { Suspense } from "react";
import { DataKeuangan } from "@/fitur/operasional/keuangan";
import type { Parameter } from "@/fitur/operasional/tampilan";
import { Kepala } from "@/komponen/ruang-kerja";
import { modul } from "@/lib/menu";

export const metadata = { title: modul.riset.nama };

export default function Riset({ searchParams }: { searchParams: Parameter }) {
  return (
    <>
      <Kepala
        judul={modul.riset.nama}
        teks="Pantau pendapatan kontrak, kerja sama, dan hibah per unit dan periode."
        pilihTahun={false}
      />
      <Suspense fallback={<p className="panel">Memuat data pendapatan…</p>}>
        <DataKeuangan modul="riset" searchParams={searchParams} />
      </Suspense>
    </>
  );
}
