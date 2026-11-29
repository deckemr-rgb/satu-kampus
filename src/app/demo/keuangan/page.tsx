import { Suspense } from "react";
import { DataKeuangan } from "@/fitur/operasional/keuangan";
import type { Parameter } from "@/fitur/operasional/tampilan";
import { Kepala } from "@/komponen/ruang-kerja";
import { modul } from "@/lib/menu";

export const metadata = { title: modul.keuangan.nama };

export default function Keuangan({
  searchParams,
}: {
  searchParams: Parameter;
}) {
  return (
    <>
      <Kepala
        judul={modul.keuangan.nama}
        teks="Telusuri pendapatan, beban, serta surplus atau defisit per periode dan unit."
        pilihTahun={false}
      />
      <Suspense fallback={<p className="panel">Memuat data keuangan…</p>}>
        <DataKeuangan modul="keuangan" searchParams={searchParams} />
      </Suspense>
    </>
  );
}
