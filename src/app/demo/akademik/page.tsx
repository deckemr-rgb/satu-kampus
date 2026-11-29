import Link from "next/link";
import { Suspense } from "react";
import { DataAkademik } from "@/fitur/operasional/akademik";
import { MahasiswaResmi } from "@/fitur/operasional/mahasiswa-resmi";
import type { Parameter } from "@/fitur/operasional/tampilan";
import { Kepala } from "@/komponen/ruang-kerja";
import { modul, rute } from "@/lib/menu";

export const metadata = { title: modul.akademik.nama };

export default function Akademik({
  searchParams,
}: {
  searchParams: Parameter;
}) {
  return (
    <Suspense fallback={<p className="panel">Memuat data akademik…</p>}>
      <TampilanAkademik searchParams={searchParams} />
    </Suspense>
  );
}

async function TampilanAkademik({ searchParams }: { searchParams: Parameter }) {
  const q = await searchParams;
  const snapshot =
    q.tampilan === "snapshot" ||
    [q.tahun, q.unit, q.jenjang, q.jalur].some((nilai) => nilai !== undefined);

  return (
    <>
      <Kepala
        judul={modul.akademik.nama}
        teks={
          snapshot
            ? "Rincian snapshot akademik per program studi, jenjang, dan jalur masuk."
            : "Jumlah mahasiswa aktif menurut publikasi resmi universitas."
        }
        pilihTahun={false}
      >
        <Link
          className="btn"
          href={snapshot ? rute.akademik : `${rute.akademik}?tampilan=snapshot`}
        >
          {snapshot ? "Lihat data resmi UGM" : "Lihat rincian snapshot"}
        </Link>
      </Kepala>
      {snapshot ? (
        <Suspense fallback={<p className="panel">Memuat snapshot akademik…</p>}>
          <DataAkademik parameter={q} />
        </Suspense>
      ) : (
        <MahasiswaResmi />
      )}
    </>
  );
}
