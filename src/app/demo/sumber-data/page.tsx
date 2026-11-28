import { Suspense } from "react";
import { SUMBER } from "@/data/resmi";
import { StatusSumberData } from "@/fitur/sumber-data/status";
import { Kepala } from "@/komponen/ruang-kerja";

export const metadata = { title: "Sumber data" };

export default function HalamanSumberData() {
  return (
    <>
      <Kepala
        judul="Sumber data"
        pilihTahun={false}
        teks="Konektor aktif, snapshot yang dipakai dasbor, dan asal setiap angka resmi."
      />
      <Suspense
        fallback={
          <section className="panel">
            <p>Memuat status konektor…</p>
          </section>
        }
      >
        <StatusSumberData />
      </Suspense>
      <section className="panel space" aria-labelledby="judul-sumber">
        <h2 id="judul-sumber">Sumber angka resmi</h2>
        <ul className="sourcelist">
          {Object.values(SUMBER).map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.judul}
              </a>{" "}
              · diakses {s.tanggal}
              {"catatan" in s ? `. ${s.catatan}` : ""}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
