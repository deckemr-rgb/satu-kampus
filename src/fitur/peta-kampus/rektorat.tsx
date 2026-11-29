"use client";

import { ArrowUpRight, BookOpen, Building2, FileText } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useState } from "react";
import { mahasiswaAktifDesember2025 } from "@/data/resmi";
import { Lencana } from "@/komponen/angka";
import { rute } from "@/lib/menu";
import type { DataPeta } from "./data";
import { AngkaPeta, cacah, type Sumber } from "./diagram";
import { KosongPeta, Serapan } from "./fakultas";
import { direktorat, direktoriUgm, kpiKampus, sumberKpi } from "./lokasi";

const jejakKpi: Sumber = {
  label: "Resmi",
  snapshot: "Cakupan universitas · Tahun 2025",
  judul: "Laporan Kinerja UGM 2025 · Gambar 33",
  url: sumberKpi,
};

export function Administrasi() {
  const aktif = mahasiswaAktifDesember2025;
  return (
    <>
      <div className="peta-periode">
        <span>Ringkasan universitas · 2025</span>
        <Lencana label="Resmi" />
      </div>
      <div className="peta-metrik-grid">
        <AngkaPeta
          kartu
          nama="Mahasiswa aktif"
          nilai={aktif.nilai}
          tampil={cacah(aktif.nilai)}
          sumber={{ ...aktif.sumber, label: "Resmi", snapshot: aktif.periode }}
          rumus="Total mahasiswa aktif yang dipublikasikan UGM di Gambar 7."
        />
        <AngkaPeta
          kartu
          nama="IKU tercapai"
          nilai={9}
          tampil={`9 / ${kpiKampus.length}`}
          sumber={jejakKpi}
          rumus="Jumlah indikator yang mencapai sedikitnya 100% dari target perjanjian kinerja."
        />
      </div>
      <h3>Layanan dan dokumen</h3>
      <Link className="peta-kartu-tautan" href={rute.akademik}>
        <BookOpen size={18} />
        <span>
          <strong>Statistik akademik</strong>
          <small>Jumlah mahasiswa menurut jenjang</small>
        </span>
        <ArrowUpRight size={15} />
      </Link>
      <a
        className="peta-kartu-tautan"
        href={direktoriUgm}
        target="_blank"
        rel="noreferrer"
      >
        <Building2 size={18} />
        <span>
          <strong>Direktori universitas</strong>
          <small>Unit, direktorat, dan layanan kampus</small>
        </span>
        <ArrowUpRight size={15} />
      </a>
      <a
        className="peta-kartu-tautan"
        href="https://ppid.ugm.ac.id/informasi-publik/"
        target="_blank"
        rel="noreferrer"
      >
        <FileText size={18} />
        <span>
          <strong>Informasi publik UGM</strong>
          <small>Dokumen tata kelola dan layanan informasi</small>
        </span>
        <ArrowUpRight size={15} />
      </a>
    </>
  );
}

export function KpiUniversitas() {
  const [pilih, setPilih] = useState(0);
  const kpi = kpiKampus[pilih];
  return (
    <>
      <div className="peta-periode">
        <span>Perjanjian kinerja · 2025</span>
        <Lencana label="Resmi" />
      </div>
      <label className="peta-select">
        Indikator
        <select
          value={pilih}
          onChange={(e) => setPilih(Number(e.target.value))}
        >
          {kpiKampus.map((k, i) => (
            <option key={k.nama} value={i}>
              IKU {i + 1} · {k.nama}
            </option>
          ))}
        </select>
      </label>
      <div className="peta-metrik-grid">
        <AngkaPeta
          kartu
          nama="Target"
          nilai={kpi.target}
          tampil={cacah(kpi.target) + kpi.unit}
          sumber={jejakKpi}
          rumus={`Target perjanjian kinerja IKU ${pilih + 1} tahun 2025.`}
        />
        <AngkaPeta
          kartu
          nama="Realisasi"
          nilai={kpi.hasil}
          tampil={cacah(kpi.hasil) + kpi.unit}
          sumber={jejakKpi}
          rumus={`Realisasi IKU ${pilih + 1} tahun 2025 yang dilaporkan UGM.`}
        />
      </div>
      <div className="peta-bacaan">
        <span>Pencapaian target</span>
        <AngkaPeta
          nama="Pencapaian target"
          nilai={kpi.capaian}
          tampil={`${cacah(kpi.capaian)}%`}
          sumber={jejakKpi}
          rumus="Persentase realisasi terhadap target yang tercantum di laporan."
        />
      </div>
      <div className="peta-garis-capaian" aria-hidden="true">
        <i
          style={
            { "--panjang": `${Math.min(100, kpi.capaian)}%` } as CSSProperties
          }
        />
      </div>
      <h3>Capaian seluruh indikator</h3>
      <fieldset
        className="peta-iku"
        aria-label="Pilih indikator kinerja universitas"
      >
        {kpiKampus.map((k, i) => (
          <button
            key={k.nama}
            type="button"
            aria-pressed={i === pilih}
            aria-label={`IKU ${i + 1}: ${k.nama}, capaian ${cacah(k.capaian)}%`}
            onClick={() => setPilih(i)}
            className="peta-iku-titik"
            data-tercapai={k.capaian >= 100}
          >
            <span>IKU {i + 1}</span>
            <b>{cacah(k.capaian)}%</b>
          </button>
        ))}
      </fieldset>
      <a className="plain" href={sumberKpi} target="_blank" rel="noreferrer">
        Buka laporan kinerja <ArrowUpRight size={15} />
      </a>
    </>
  );
}

export function KpiDirektorat({ data }: { data: DataPeta }) {
  const [pilih, setPilih] = useState<string>("dit-penelitian");
  return (
    <>
      <label className="peta-select">
        Direktorat
        <select value={pilih} onChange={(e) => setPilih(e.target.value)}>
          {direktorat.map(([id, nama]) => (
            <option key={id} value={id}>
              {nama}
            </option>
          ))}
        </select>
      </label>
      <Serapan key={pilih} data={data} id={pilih} />
      <KosongPeta
        judul="KPI tahunan direktorat belum tersedia"
        isi="Panel ini memerlukan target dan realisasi kinerja masing-masing direktorat."
      />
      <a className="plain" href={direktoriUgm} target="_blank" rel="noreferrer">
        Direktori resmi UGM <ArrowUpRight size={15} />
      </a>
    </>
  );
}
