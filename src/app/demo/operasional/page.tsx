import { Suspense } from "react";
import { DataKeuangan } from "@/fitur/operasional/keuangan";
import type { Parameter } from "@/fitur/operasional/tampilan";
import { EfisiensiBelanja, ReferensiBelanja } from "@/fitur/skenario";
import { Kepala } from "@/komponen/ruang-kerja";
import { modul } from "@/lib/menu";

export const metadata = { title: modul.belanja.nama };

export default function Operasional({
  searchParams,
}: {
  searchParams: Parameter;
}) {
  return (
    <>
      <Kepala
        judul={modul.belanja.nama}
        teks="Bandingkan realisasi dan anggaran belanja per kategori, unit, atau bulan."
        pilihTahun={false}
      />
      <Suspense fallback={<p className="panel">Memuat data anggaran…</p>}>
        <DataKeuangan modul="belanja" searchParams={searchParams} />
      </Suspense>
      <ReferensiBelanja />
      <EfisiensiBelanja />
    </>
  );
}
