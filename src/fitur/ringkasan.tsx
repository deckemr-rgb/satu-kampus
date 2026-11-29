"use client";
import Link from "next/link";
import { useState } from "react";
import { mahasiswaAktifDesember2025 } from "@/data/resmi";
import { Angka, jejakContoh, type LabelAngka, Lencana } from "@/komponen/angka";
import { useDetail } from "@/komponen/detail";
import { Ikon } from "@/komponen/ikon";
import { Kepala, useRuang } from "@/komponen/ruang-kerja";
import { miliar, persen, rupiah } from "@/lib/format";
import { rute } from "@/lib/menu";
import {
  type BasisContoh,
  bebanNama,
  bulan,
  paket,
  palette,
  posNama,
  seri,
  tahunData,
} from "./contoh-s0";
import { lokasi } from "./peta-kampus/lokasi";
import { PetaTigaDimensi } from "./peta-kampus/peta";

function indikator(d: BasisContoh) {
  return [
    {
      judul: "Surplus operasional",
      ikon: "trend-up",
      nilai: d.pendapatan - d.beban,
      catatan: "Tanpa pembatasan",
      label: "Resmi",
      rumus: `${rupiah(d.pendapatan)} pendapatan dikurangi ${rupiah(d.beban)} beban. Halaman PDF 12.`,
    },
    {
      judul: "Cadangan awal",
      ikon: "wallet",
      nilai: d.kas + d.investasi,
      catatan: "Kas dan investasi pendek",
      label: "Resmi",
      rumus: `${rupiah(d.kas)} kas ditambah ${rupiah(d.investasi)} investasi jangka pendek. Halaman PDF 11.`,
    },
    {
      judul: "Dana abadi",
      ikon: "bank",
      nilai: d.abadi,
      catatan: "Saldo akhir tahun",
      label: "Resmi",
      rumus:
        "Saldo dana abadi per 31 Desember, laporan posisi keuangan konsolidasian, halaman PDF 11.",
    },
  ] satisfies {
    judul: string;
    ikon: string;
    nilai: number;
    catatan: string;
    label: LabelAngka;
    rumus: string;
  }[];
}
function Indikator() {
  const { data, tahun } = useRuang();
  const mahasiswa = mahasiswaAktifDesember2025;
  const jumlahMahasiswa = new Intl.NumberFormat("id-ID").format(
    mahasiswa.nilai,
  );
  return (
    <section className="kpis" aria-label="Indikator utama">
      <Angka
        judul="Mahasiswa Aktif UGM"
        angka={{
          nilai: mahasiswa.nilai,
          label: "Resmi",
          rumus:
            "Total mahasiswa aktif seluruh jenjang yang tercantum pada Gambar 7.",
          sumber: mahasiswa.sumber,
          snapshot: `Cakupan universitas · ${mahasiswa.periode}`,
        }}
        tampilan={`${jumlahMahasiswa} mahasiswa`}
        tampilanDetail={`${jumlahMahasiswa} mahasiswa`}
        className="kpi main"
        labelTerpisah
      >
        <span className="khead">
          <span className="kicon">
            <Ikon nama="graduation-cap" />
          </span>
          <Lencana label="Resmi" />
        </span>
        <span className="kname">Mahasiswa Aktif UGM</span>
        <span className="value">{jumlahMahasiswa}</span>
        <span className="note">Seluruh jenjang · {mahasiswa.periode}</span>
      </Angka>
      {indikator(data).map((k, i) => {
        const history = [
          indikator(tahunData[2023])[i].nilai,
          indikator(tahunData[2024])[i].nilai,
        ];
        return (
          <Angka
            key={k.judul}
            judul={k.judul}
            angka={jejakContoh(k.nilai, k.label, k.rumus, tahun)}
            className="kpi"
            labelTerpisah
          >
            <span className="khead">
              <span className="kicon">
                <Ikon nama={k.ikon} />
              </span>
              <Lencana label={k.label} />
            </span>
            <span className="kname">{k.judul}</span>
            <span className="value">{miliar(k.nilai)}</span>
            <span className="note">{k.catatan}</span>
            <span className="minibars" aria-hidden="true">
              {([2023, 2024] as const).map((th) => (
                <span key={th}>
                  <b
                    style={{
                      height: Math.max(
                        3,
                        (23 * history[th - 2023]) / Math.max(...history),
                      ),
                    }}
                  />
                  <small>{th - 2000}</small>
                </span>
              ))}
            </span>
          </Angka>
        );
      })}
    </section>
  );
}
function Tren() {
  const { data, tahun } = useRuang(),
    detail = useDetail(),
    [jenis, setJenis] = useState<"pendapatan" | "beban">("pendapatan");
  const [aktif, setAktif] = useState<number | null>(null);
  const values = seri(data, jenis),
    maks = Math.ceil(Math.max(...values) / 1e11) * 1e11;
  const x = (i: number) => 37 + 48 * i,
    y = (n: number) => 138 - (125 * n) / maks;
  const path = values.reduce(
    (s, v, i) =>
      i === 0
        ? `M ${x(i)} ${y(v)}`
        : `${s} C ${x(i) - 24} ${y(values[i - 1])}, ${x(i) - 24} ${y(v)}, ${x(i)} ${y(v)}`,
    "",
  );
  return (
    <section className="panel">
      <div className="rowhead">
        <div>
          <h2>Tren keuangan</h2>
          <p>Distribusi bulanan · dalam miliar rupiah</p>
        </div>
        <div className="seg">
          {(["pendapatan", "beban"] as const).map((j) => (
            <button
              type="button"
              key={j}
              aria-pressed={j === jenis}
              onClick={() => setJenis(j)}
            >
              {j === "beban" ? "Beban" : "Pendapatan"}
            </button>
          ))}
        </div>
      </div>
      <div className="chartbody">
        <input
          className="pilih-bulan"
          type="range"
          aria-label="Bulan grafik"
          min={0}
          max={11}
          value={aktif ?? 0}
          aria-valuetext={`${bulan[aktif ?? 0]} ${miliar(values[aktif ?? 0])}`}
          onFocus={() => setAktif(aktif ?? 0)}
          onBlur={() => setAktif(null)}
          onChange={(e) => setAktif(Number(e.target.value))}
        />
        <svg
          role="img"
          aria-label={`Pola ${jenis} bulanan, simulasi ${tahun}`}
          viewBox="0 0 585 160"
          className="grafik"
        >
          <title>Distribusi bulanan</title>
          <defs>
            <linearGradient id="emas" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#f3d586" stopOpacity=".65" />
              <stop offset="1" stopColor="#f3d586" stopOpacity=".07" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <text x="0" y={y((maks * i) / 4) + 3}>
                {(maks * i) / 4e9}
              </text>
              <path
                d={`M 37 ${y((maks * i) / 4)} H 565`}
                stroke="#dfe6eb"
                strokeDasharray="3 4"
              />
            </g>
          ))}
          <path d={`${path} L 565 138 H 37 Z`} fill="url(#emas)" />
          <path d={path} stroke="#c79b30" strokeWidth="2.5" fill="none" />
          {bulan.map((b, i) => (
            <g key={b}>
              <text x={x(i)} y="157" textAnchor="middle">
                {b}
              </text>
              <rect
                x={x(i) - 18}
                y="0"
                width="40"
                height="140"
                fill="transparent"
                onPointerEnter={() => setAktif(i)}
                onPointerLeave={() => setAktif(null)}
              />
            </g>
          ))}
        </svg>
        {aktif !== null && (
          <span className="tip tooltip-chart">
            {bulan[aktif]} · {miliar(values[aktif])}
          </span>
        )}
      </div>
      <div className="chartfoot">
        <span className="guide">
          <span className="dot" style={{ background: "#c79b30" }} />
          Simulasi bulanan
        </span>
        <button
          type="button"
          className="plain"
          onClick={() =>
            detail({
              judul: "Cara angka ini dihitung",
              isi: (
                <>
                  <Lencana label="Simulasi" />
                  <p>
                    Total {jenis} {tahun} dibagi dengan bobot bulanan contoh.
                    Sisa pembulatan masuk ke Desember.
                  </p>
                  <p>
                    {values
                      .map((v, i) => `${bulan[i]} ${miliar(v)}`)
                      .join(" · ")}
                  </p>
                </>
              ),
            })
          }
        >
          Cara dihitung <Ikon nama="info" />
        </button>
      </div>
    </section>
  );
}
function Komposisi() {
  const { data: d, tahun } = useRuang();
  let awal = 0;
  const stops = d.pos.map((v, i) => {
    const akhir = awal + (100 * v) / d.pendapatan;
    const stop = `${palette[i]} ${awal}% ${akhir}%`;
    awal = akhir;
    return stop;
  });
  return (
    <section className="panel">
      <div className="rowhead">
        <div>
          <h2>Komposisi pendapatan</h2>
          <p>Pendapatan tanpa pembatasan</p>
        </div>
        <Lencana label="Resmi" />
      </div>
      <div className="donutwrap">
        <div
          className="circle bagan-donat"
          style={{ background: `conic-gradient(${stops.join(",")})` }}
        >
          <div className="center">
            <b>
              Rp
              {(d.pendapatan / 1e12).toLocaleString("id-ID", {
                maximumFractionDigits: 1,
              })}{" "}
              T
            </b>
            <small>Total pendapatan</small>
          </div>
        </div>
        <div className="legend">
          {posNama.map((nama, i) => (
            <Angka
              key={nama}
              judul={nama}
              angka={jejakContoh(
                d.pos[i],
                "Resmi",
                `${rupiah(d.pos[i])} ÷ ${rupiah(d.pendapatan)} = ${persen((100 * d.pos[i]) / d.pendapatan)}. Catatan 26.`,
                tahun,
              )}
              labelTerpisah
            >
              <span className="dot" style={{ background: palette[i] }} />
              {nama}
              <b>{persen((100 * d.pos[i]) / d.pendapatan)}</b>
            </Angka>
          ))}
        </div>
      </div>
      <div className="chartfoot">
        <span>Laporan keuangan {tahun}</span>
        <Angka
          className="plain"
          judul="Total pendapatan"
          angka={jejakContoh(
            d.pendapatan,
            "Resmi",
            "Jumlah pendapatan tanpa pembatasan. Halaman PDF 12 dan 64.",
            tahun,
          )}
          labelTerpisah
        >
          Lihat sumber <Ikon nama="arrow-up-right" />
        </Angka>
      </div>
    </section>
  );
}
function PratinjauKampus() {
  const [gedung, pilihGedung] = useState(lokasi[0]);
  return (
    <section className="panel ring-peta" aria-labelledby="ring-peta-judul">
      <div className="rowhead">
        <div>
          <h2 id="ring-peta-judul">Peta kampus 3D</h2>
          <p>Kawasan Bulaksumur · {lokasi.length} lokasi</p>
        </div>
        <Link className="plain" href={rute.peta}>
          Buka peta lengkap <Ikon nama="arrow-up-right" />
        </Link>
      </div>
      <PetaTigaDimensi aktif={gedung} pilih={pilihGedung} />
      <p className="ring-lokasi" aria-live="polite">
        <strong>{gedung.nama}</strong> · {gedung.jenis}
      </p>
    </section>
  );
}
export function Ringkasan() {
  const { data: d, pilihPaket, tahun } = useRuang();
  return (
    <>
      <Kepala
        judul="Ringkasan pimpinan"
        teks="Posisi keuangan, belanja operasional, dan perencanaan kebijakan universitas."
      >
        <Link href={rute.keuangan} className="btn primary">
          <Ikon nama="wallet" />
          Buka analisis keuangan
        </Link>
      </Kepala>
      <div className="ring-depan">
        <Indikator />
        <div className="ring-utama">
          <Tren />
          <PratinjauKampus />
        </div>
        <div className="ring-bawah">
          <section className="panel">
            <div className="rowhead">
              <div>
                <h2>Paket kebijakan</h2>
                <p>Alternatif pendanaan menuju UKT Rp0</p>
              </div>
              <Link className="plain" href={rute.paket}>
                Bandingkan <Ikon nama="arrow-right" />
              </Link>
            </div>
            <div className="rows">
              {paket.slice(0, 3).map((p, i) => (
                <Link
                  className="listrow"
                  key={p.nama}
                  href={rute.ukt}
                  onClick={() => pilihPaket(i)}
                >
                  <span className="left">
                    <span className={`smicon ${p.warna}`}>
                      <Ikon nama={p.ikon} />
                    </span>
                    <span>
                      <strong>{p.nama}</strong>
                      <small>{p.tuas}</small>
                    </span>
                  </span>
                  <Ikon nama="caret-right" />
                </Link>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="rowhead">
              <div>
                <h2>Belanja operasional</h2>
                <p>Realisasi per kategori</p>
              </div>
              <Lencana label="Resmi" />
            </div>
            <div className="spend">
              {bebanNama.slice(0, 3).map((n, i) => (
                <div key={n}>
                  <span>
                    {n}
                    <Angka
                      judul={n}
                      angka={jejakContoh(
                        d.belanja[i],
                        "Resmi",
                        "Realisasi belanja konsolidasian pada halaman PDF 12.",
                        tahun,
                      )}
                      labelTerpisah
                    />
                  </span>
                  <progress aria-label={n} value={d.belanja[i]} max={d.beban} />
                </div>
              ))}
            </div>
            <Link className="plain" href={rute.belanja}>
              Rincian belanja <Ikon nama="arrow-right" />
            </Link>
          </section>
          <Komposisi />
        </div>
      </div>
    </>
  );
}
