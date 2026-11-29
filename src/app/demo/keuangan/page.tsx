import { Suspense } from "react";
import { AiAuditor } from "@/fitur/operasional/ai-auditor/auditor";
import { DataKeuangan } from "@/fitur/operasional/keuangan";
import type { Parameter } from "@/fitur/operasional/tampilan";
import { Kepala } from "@/komponen/ruang-kerja";
import { modul } from "@/lib/menu";

import "./ai-auditor.css";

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
      <AiAuditor />
      <Suspense fallback={<p className="panel">Memuat data keuangan…</p>}>
        <DataKeuangan modul="keuangan" searchParams={searchParams} />
      </Suspense>
    </>
  );
}
