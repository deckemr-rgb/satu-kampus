"use client";

import { ArrowUpRight, ChartNoAxesColumn, Layers3 } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { Angka, Lencana } from "@/komponen/angka";
import { rute } from "@/lib/menu";
import { KanvasSebaran, type PilihanSebaran } from "./kanvas-sebaran";
import {
  type JenisUkt,
  jenisUkt,
  rentangUkt,
  type SebaranTahun,
  type SebaranUnit,
} from "./sebaran";

const jumlahId = new Intl.NumberFormat("id-ID");
const namaJenis: Record<JenisUkt, string> = {
  reguler: "S1 Reguler",
  lain: "Non-S1 Reguler",
};
const pilihanJenis = [
  { id: "semua", nama: "Kedua kelompok" },
  { id: "reguler", nama: namaJenis.reguler },
  { id: "lain", nama: namaJenis.lain },
] as const;

type FilterJenis = (typeof pilihanJenis)[number]["id"];
const jenisReguler: readonly JenisUkt[] = ["reguler"];
const jenisLain: readonly JenisUkt[] = ["lain"];

function puncakSebaran(
  unit: SebaranUnit[],
  jenis: readonly JenisUkt[],
): PilihanSebaran {
  let hasil = { unitId: unit[0].id, rentang: 0 };
  let maksimum = -1;
  for (const u of unit) {
    if (!u.ada) continue;
    for (const [rentang, sel] of u.sel.entries()) {
      const n = jenis.reduce((total, j) => total + sel[j], 0);
      if (n > maksimum) {
        maksimum = n;
        hasil = { unitId: u.id, rentang };
      }
    }
  }
  return hasil;
}

function Matriks({
  unit,
  jenis,
  aktif,
  pilih,
  maksimum,
}: {
  unit: SebaranUnit[];
  jenis: readonly JenisUkt[];
  aktif: PilihanSebaran;
  pilih: (pilihan: PilihanSebaran) => void;
  maksimum: number;
}) {
  return (
    <div className="ukt-matriks" id="matriks-sebaran-ukt">
      <div className="ukt-matriks-kepala">
        <h3 id="judul-matriks-ukt">Matriks UKT 2D</h3>
        <p>Pilih sel untuk membuka rinciannya.</p>
      </div>
      <div className="tablewrap">
        <table aria-labelledby="judul-matriks-ukt">
          <thead>
            <tr>
              <th scope="col">UKT per semester</th>
              {unit.map((u) => (
                <th scope="col" key={u.id} aria-label={u.nama} title={u.nama}>
                  {u.kode}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...rentangUkt].reverse().map((r, i) => {
              const rentang = rentangUkt.length - i - 1;
              return (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  {unit.map((u) => (
                    <td key={u.id}>
                      {u.ada ? (
                        <button
                          type="button"
                          className="ukt-sel"
                          aria-pressed={
                            aktif.unitId === u.id && aktif.rentang === rentang
                          }
                          aria-label={`${u.nama}, ${r.label}. ${jenis.map((j) => `${namaJenis[j]} ${jumlahId.format(u.sel[rentang][j])}`).join(", ")}.`}
                          onClick={() => pilih({ unitId: u.id, rentang })}
                        >
                          {jenis.map((j) => {
                            const n = u.sel[rentang][j];
                            return (
                              <i
                                aria-hidden="true"
                                data-jenis={j}
                                data-kosong={n === 0}
                                key={j}
                                style={
                                  {
                                    "--ukt-intensitas":
                                      0.22 + 0.78 * (n / maksimum) ** 0.55,
                                  } as CSSProperties
                                }
                              />
                            );
                          })}
                        </button>
                      ) : (
                        <span
                          className="ukt-tanpa-data"
                          title="Unit belum memiliki data"
                        >
                          —
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SebaranUkt({
  snapshot,
  data,
}: {
  snapshot?: string;
  data: SebaranTahun[];
}) {
  const [tahun, pilihTahun] = useState(data[0]?.tahun ?? "");
  const [unitId, pilihUnit] = useState("");
  const [filter, pilihFilter] = useState<FilterJenis>("semua");
  const [pilihan, pilih] = useState<PilihanSebaran | null>(null);
  const rincian = useRef<HTMLElement>(null);
  const periode = data.find((d) => d.tahun === tahun) ?? data[0];
  const unit = useMemo(
    () => periode?.unit.filter((u) => !unitId || u.id === unitId) ?? [],
    [periode, unitId],
  );
  const jenis =
    filter === "reguler"
      ? jenisReguler
      : filter === "lain"
        ? jenisLain
        : jenisUkt;

  if (!periode || !unit.length)
    return (
      <section
        className="panel ukt-sebaran"
        id="sebaran-ukt"
        aria-labelledby="judul-sebaran"
      >
        <h2 id="judul-sebaran">Sebaran UKT per fakultas</h2>
        <p>Snapshot akademik belum berisi agregat mahasiswa untuk dipetakan.</p>
        <Link className="plain" href={rute.sumber}>
          Buka sumber data <ArrowUpRight size={13} />
        </Link>
      </section>
    );

  const aktif =
    pilihan && unit.some((u) => u.id === pilihan.unitId)
      ? pilihan
      : puncakSebaran(unit, jenis);
  const unitAktif = unit.find((u) => u.id === aktif.unitId) ?? unit[0];
  const terpetakan = jenis.reduce((total, j) => total + unitAktif.total[j], 0);
  const maksimum = Math.max(
    1,
    ...periode.unit.flatMap((u) =>
      u.sel.flatMap((sel) => jenisUkt.map((j) => sel[j])),
    ),
  );
  const tanpaTarif = unit.reduce(
    (a, u) => a + jenis.reduce((b, j) => b + u.tanpaTarif[j], 0),
    0,
  );
  const jejak = {
    label: periode.label,
    sumber: { judul: "Snapshot akademik aktif", url: rute.sumber },
    snapshot: `TA ${periode.tahun} · ${snapshot}`,
  };

  function bukaRincian(sasaran: PilihanSebaran) {
    pilih(sasaran);
    const panel = rincian.current;
    if (!panel) return;
    const { top } = panel.getBoundingClientRect();
    if (top >= 58 && top + 100 <= window.innerHeight) return;
    const minimGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    panel.scrollIntoView({
      block: "start",
      behavior: minimGerak ? "instant" : "smooth",
    });
  }

  return (
    <section
      className="panel ukt-sebaran"
      id="sebaran-ukt"
      aria-labelledby="judul-sebaran"
    >
      <div className="ukt-sebaran-kepala">
        <div className="ukt-sebaran-judul">
          <span className="ukt-ikon">
            <Layers3 size={20} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div>
            <h2 id="judul-sebaran">Sebaran UKT per fakultas</h2>
            <p>
              Tinggi balok menunjukkan jumlah mahasiswa pada setiap rentang
              tarif.
            </p>
          </div>
        </div>
        <Lencana label={periode.label} />
      </div>
      <div className="ukt-filter">
        <label>
          Tahun akademik
          <select
            value={periode.tahun}
            onChange={(e) => {
              pilihTahun(e.target.value);
              pilih(null);
            }}
          >
            {data.map((d) => (
              <option key={d.tahun}>{d.tahun}</option>
            ))}
          </select>
        </label>
        <label>
          Fakultas atau sekolah
          <select
            value={unitId}
            onChange={(e) => {
              pilihUnit(e.target.value);
              pilih(null);
            }}
          >
            <option value="">Semua fakultas dan sekolah</option>
            {periode.unit.map((u) => (
              <option value={u.id} key={u.id}>
                {u.nama}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="ukt-filter-jenis" aria-label="Kelompok UKT">
          {pilihanJenis.map((j) => (
            <button
              key={j.id}
              type="button"
              aria-pressed={j.id === filter}
              onClick={() => {
                pilihFilter(j.id);
                pilih(null);
              }}
            >
              {j.nama}
            </button>
          ))}
        </fieldset>
      </div>
      <div className="ukt-legenda">
        <span>
          <i data-jenis="reguler" /> <b>S1 Reguler</b> · sasaran UKT Rp0
        </span>
        <span>
          <i data-jenis="lain" /> <b>Non-S1 Reguler</b> · potensi subsidi silang
        </span>
      </div>
      <div className="ukt-peta">
        <div className="ukt-peta-stage">
          <div className="ukt-peta-label">
            <ChartNoAxesColumn size={15} aria-hidden="true" /> Sebaran 3D
          </div>
          <KanvasSebaran
            unit={unit}
            jenis={jenis}
            maksimum={maksimum}
            aktif={aktif}
            pilih={bukaRincian}
          />
          <div className="ukt-peta-kaki">
            <span>Tarif UKT per semester · Rp juta</span>
            <span>Fakultas dan sekolah</span>
          </div>
        </div>
        <aside
          className="ukt-rincian"
          aria-label="Rincian sel UKT"
          ref={rincian}
        >
          <div className="ukt-rincian-atas" aria-live="polite">
            <p>Rincian sebaran</p>
            <h3>{unitAktif.nama}</h3>
            <span>{rentangUkt[aktif.rentang].label} per semester</span>
          </div>
          {unitAktif.ada ? (
            <>
              <div className="ukt-rincian-angka">
                {jenis.map((j) => {
                  const nilai = unitAktif.sel[aktif.rentang][j];
                  const tampil = `${jumlahId.format(nilai)} mahasiswa`;
                  return (
                    <Angka
                      key={j}
                      judul={namaJenis[j]}
                      angka={{
                        ...jejak,
                        nilai,
                        rumus: `Jumlah mahasiswa ${namaJenis[j]} di ${unitAktif.nama} dengan tarif kelompok per semester dalam rentang ${rentangUkt[aktif.rentang].label}.`,
                      }}
                      tampilan={tampil}
                      tampilanDetail={tampil}
                      className="ukt-angka-kartu"
                      labelTerpisah
                    >
                      <span>
                        <i data-jenis={j} /> {namaJenis[j]}
                      </span>
                      <strong>{tampil}</strong>
                    </Angka>
                  );
                })}
              </div>
              <p className="ukt-catatan">
                <Angka
                  judul="Total mahasiswa terpetakan di unit ini"
                  angka={{
                    ...jejak,
                    nilai: terpetakan,
                    rumus:
                      "Jumlah mahasiswa dari seluruh rentang tarif per semester di unit ini untuk kelompok yang ditampilkan.",
                  }}
                  tampilan={jumlahId.format(terpetakan)}
                  tampilanDetail={`${jumlahId.format(terpetakan)} mahasiswa`}
                  className="ukt-angka-teks"
                  labelTerpisah
                />{" "}
                mahasiswa terpetakan di unit ini.
              </p>
              <div className="ukt-rincian-tautan">
                <Link
                  className="plain"
                  href={`${rute.akademik}?${new URLSearchParams({ tahun: periode.tahun, unit: unitAktif.id })}`}
                >
                  Lihat rincian prodi <ArrowUpRight size={13} />
                </Link>
                <a className="plain" href="#matriks-sebaran-ukt">
                  Ke matriks 2D
                </a>
              </div>
            </>
          ) : (
            <p>Unit ini belum memiliki data mahasiswa pada periode pilihan.</p>
          )}
        </aside>
      </div>
      <Matriks
        unit={unit}
        jenis={jenis}
        aktif={aktif}
        pilih={bukaRincian}
        maksimum={maksimum}
      />
      {tanpaTarif > 0 && (
        <p className="ukt-catatan">
          <Angka
            judul="Mahasiswa tanpa padanan tarif"
            angka={{
              ...jejak,
              nilai: tanpaTarif,
              rumus:
                "Jumlah mahasiswa dalam filter yang tidak memiliki tarif cocok menurut tahun akademik, prodi, jalur, dan kelompok UKT.",
            }}
            tampilan={jumlahId.format(tanpaTarif)}
            tampilanDetail={`${jumlahId.format(tanpaTarif)} mahasiswa`}
            className="ukt-angka-teks"
            labelTerpisah
          />{" "}
          mahasiswa tanpa padanan tarif belum muncul di peta.
        </p>
      )}
      <p className="ukt-catatan">
        Peta memakai tarif kelompok per semester. Basis subsidi silang dari
        penyesuaian tarif dalam model mencakup S1 IUP serta S2/S3 jalur
        Internasional dan Eksekutif.
      </p>
    </section>
  );
}
