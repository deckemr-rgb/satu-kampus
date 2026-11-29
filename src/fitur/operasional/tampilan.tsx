import Form from "next/form";
import Link from "next/link";
import { Angka, Lencana } from "@/komponen/angka";
import { Ikon } from "@/komponen/ikon";
import { miliar, persen, rupiah } from "@/lib/format";
import type { Label } from "@/lib/konektor/tipe";
import { rute } from "@/lib/menu";

export type Parameter = Promise<Record<string, string | string[] | undefined>>;
type Opsi = { nilai: string; nama: string };
export type Filter = { nama: string; opsi: Opsi[]; nilai: string };
export type SumberSnapshot = { id: string; label: Label };
export type Metrik = {
  nama: string;
  rumus: string;
  format?: "jumlah" | "persen";
};
type Baris = { id: string; nama: string; nilai: (number | null)[] };

const bilangan = new Intl.NumberFormat("id-ID");

export function pilihFilter(
  nama: string,
  opsi: Opsi[],
  nilai: string | string[] | undefined,
): Filter {
  return {
    nama,
    opsi,
    nilai: opsi.find((o) => o.nilai === nilai)?.nilai ?? opsi[0]?.nilai ?? "",
  };
}

export function DataKosong({ adaSnapshot }: { adaSnapshot: boolean }) {
  return (
    <section className="panel">
      <h2>
        {adaSnapshot ? "Belum ada baris data" : "Snapshot belum tersedia"}
      </h2>
      <p>
        {adaSnapshot
          ? "Snapshot aktif belum memuat data untuk modul ini."
          : "Periksa ketersediaan snapshot pada pengelolaan data."}
      </p>
      <Link href={rute.sumber} className="plain">
        Buka sumber data <Ikon nama="arrow-right" />
      </Link>
    </section>
  );
}

function Nilai({
  metrik,
  nilai,
  snapshot,
  konteks,
  kartu,
}: {
  metrik: Metrik;
  nilai: number | null;
  snapshot: SumberSnapshot;
  konteks: string;
  kartu?: boolean;
}) {
  const tampil =
    nilai === null
      ? "—"
      : metrik.format === "jumlah"
        ? bilangan.format(nilai)
        : metrik.format === "persen"
          ? persen(nilai)
          : kartu && Math.abs(nilai) >= 1_000_000_000
            ? miliar(nilai)
            : rupiah(nilai);
  if (nilai === null) {
    return kartu ? (
      <div className="metrik-data">
        <span>{metrik.nama}</span>
        <strong>Belum tersedia</strong>
      </div>
    ) : (
      <span>Belum tersedia</span>
    );
  }
  return (
    <Angka
      judul={kartu ? metrik.nama : `${metrik.nama} · ${konteks}`}
      angka={{
        nilai,
        label: snapshot.label,
        rumus: `${metrik.rumus} Cakupan: ${konteks}.`,
        sumber: { judul: "Snapshot aktif", url: rute.sumber },
        snapshot: snapshot.id,
      }}
      tampilan={tampil}
      tampilanDetail={metrik.format ? tampil : undefined}
      className={kartu ? "metrik-data" : "angka-tabel"}
      labelTerpisah
    >
      {kartu ? (
        <>
          <span>{metrik.nama}</span>
          <strong>{tampil}</strong>
        </>
      ) : (
        tampil
      )}
    </Angka>
  );
}

export function TampilanData({
  href,
  filter,
  snapshot,
  cakupan,
  judulTabel,
  namaBaris,
  metrik,
  total,
  baris,
  catatan,
}: {
  href: string;
  filter: Record<string, Filter>;
  snapshot: SumberSnapshot;
  cakupan: string;
  judulTabel: string;
  namaBaris: string;
  metrik: Metrik[];
  total: (number | null)[];
  baris: Baris[];
  catatan?: string;
}) {
  const bidangFilter = Object.entries(filter);
  return (
    <>
      <section className="panel filter-data" aria-labelledby="judul-filter">
        <div className="rowhead">
          <h2 id="judul-filter">Filter data</h2>
          <Lencana label={snapshot.label} />
        </div>
        <Form
          action={href}
          className="form-filter-data"
          key={JSON.stringify(bidangFilter.map(([, f]) => f.nilai))}
        >
          {bidangFilter.map(([kunci, f]) => (
            <label key={kunci}>
              {f.nama}
              <select name={kunci} defaultValue={f.nilai}>
                {f.opsi.map((o) => (
                  <option key={o.nilai} value={o.nilai}>
                    {o.nama}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button type="submit" className="btn primary">
            Terapkan filter
          </button>
        </Form>
      </section>
      <section className="panel space" aria-labelledby="judul-rincian">
        <div className="rowhead">
          <div>
            <h2 id="judul-rincian">{judulTabel}</h2>
            <p>{cakupan}</p>
          </div>
          <Link href={rute.sumber} className="plain">
            Sumber data <Ikon nama="arrow-right" />
          </Link>
        </div>
        {baris.length > 0 ? (
          <>
            <div className="ringkasan-data">
              {metrik.map((m, i) => (
                <Nilai
                  kartu
                  key={m.nama}
                  metrik={m}
                  nilai={total[i]}
                  snapshot={snapshot}
                  konteks={cakupan}
                />
              ))}
            </div>
            <div className="tablewrap tabel-data">
              <table>
                <thead>
                  <tr>
                    <th scope="col">{namaBaris}</th>
                    {metrik.map((m) => (
                      <th key={m.nama} scope="col">
                        {m.nama}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {baris.map((b) => (
                    <tr key={b.id}>
                      <th scope="row">{b.nama}</th>
                      {metrik.map((m, i) => (
                        <td key={m.nama}>
                          <Nilai
                            metrik={m}
                            nilai={b.nilai[i]}
                            snapshot={snapshot}
                            konteks={`${b.nama} · ${cakupan}`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {catatan && <p className="hint">{catatan}</p>}
          </>
        ) : (
          <p>Tidak ada data untuk filter ini. Pilih cakupan lain.</p>
        )}
      </section>
    </>
  );
}

export function opsiUnit<T extends string>(
  id: T[],
  nama: Map<string, string>,
): Opsi[] {
  return [...new Set(id)]
    .map((nilai) => ({ nilai, nama: nama.get(nilai) ?? nilai }))
    .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
}
