"use client";

import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  Map as IkonPeta,
  LocateFixed,
  MapPin,
  Search,
} from "lucide-react";
import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import type { DataPeta } from "./data";
import {
  Agenda,
  Keuangan,
  KpiFakultas,
  Kurikulum,
  Mahasiswa,
  Tarif,
} from "./fakultas";
import { type Lokasi, lokasi, sumberDenah } from "./lokasi";
import { PetaTigaDimensi } from "./peta";
import { Administrasi, KpiDirektorat, KpiUniversitas } from "./rektorat";

const panelUnit = [
  "Mahasiswa",
  "Kurikulum",
  "Keuangan",
  "UKT",
  "Rencana dekan",
  "Permohonan fakultas",
  "KPI tahunan",
] as const;
const panelRektor = ["Administrasi", "KPI kampus", "KPI direktorat"] as const;
type Tab = (typeof panelUnit)[number] | (typeof panelRektor)[number];

function IsiPanel({
  tab,
  unit,
  data,
}: {
  tab: Tab;
  unit: Lokasi;
  data: DataPeta;
}) {
  switch (tab) {
    case "Administrasi":
      return <Administrasi />;
    case "KPI kampus":
      return <KpiUniversitas />;
    case "KPI direktorat":
      return <KpiDirektorat data={data} />;
    case "Mahasiswa":
      return <Mahasiswa unit={unit} data={data} />;
    case "Kurikulum":
      return <Kurikulum unit={unit} data={data} />;
    case "Keuangan":
      return <Keuangan unit={unit} data={data} />;
    case "UKT":
      return <Tarif unit={unit} data={data} />;
    case "Rencana dekan":
    case "Permohonan fakultas":
      return <Agenda mode={tab} unit={unit} />;
    case "KPI tahunan":
      return <KpiFakultas unit={unit} data={data} />;
  }
}

export function RuangPeta({ data }: { data: DataPeta }) {
  const [aktif, setAktif] = useState(lokasi[0]);
  const [tab, setTab] = useState<Tab>("Administrasi");
  const [cari, setCari] = useState("");
  const judulDetail = useRef<HTMLHeadingElement>(null);
  const isRektor = aktif.jenis === "Rektorat";
  const tabAktif = isRektor ? panelRektor : panelUnit;
  const daftar = lokasi.filter((l) =>
    `${l.nama} ${l.singkat}`.toLowerCase().includes(cari.trim().toLowerCase()),
  );

  function pilih(gedung: Lokasi) {
    if (aktif.id !== gedung.id) {
      if (aktif.jenis === "Rektorat" || gedung.jenis === "Rektorat") {
        setTab(gedung.jenis === "Rektorat" ? "Administrasi" : "Mahasiswa");
      }
      setAktif(gedung);
    }
    if (window.matchMedia("(max-width: 940px)").matches) {
      const denganGerak = !window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches;
      requestAnimationFrame(() => {
        judulDetail.current?.focus({ preventScroll: true });
        judulDetail.current?.scrollIntoView({
          behavior: denganGerak ? "smooth" : "instant",
          block: "start",
        });
      });
    }
  }

  return (
    <div className="peta-ruang">
      <section
        className="peta-kartu peta-utama"
        id="denah-kampus-kartu"
        aria-labelledby="denah-kampus"
      >
        <div className="peta-kepala">
          <div className="peta-identitas">
            <span className="peta-ikon">
              <IkonPeta size={20} strokeWidth={1.7} />
            </span>
            <div>
              <h2 id="denah-kampus">Kawasan Bulaksumur</h2>
              <span>
                <MapPin size={12} /> Sleman, D.I. Yogyakarta
              </span>
            </div>
          </div>
          <label className="peta-pilih-gedung">
            <LocateFixed size={16} />
            <select
              aria-label="Pilih gedung kampus"
              value={aktif.id}
              onChange={(e) => {
                const gedung = lokasi.find((l) => l.id === e.target.value);
                if (gedung) pilih(gedung);
              }}
            >
              {lokasi.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nama}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
        <PetaTigaDimensi aktif={aktif} pilih={pilih} />
        <div className="peta-kaki">
          <span>
            <i /> Model skematis · posisi acuan 2023
          </span>
          <a href={sumberDenah} target="_blank" rel="noreferrer">
            Denah UGM <ArrowUpRight size={13} />
          </a>
        </div>
        <details className="peta-direktori">
          <summary>
            <Building2 size={17} /> Direktori gedung{" "}
            <span>18 fakultas · 2 sekolah · 1 rektorat</span>
            <ChevronDown size={16} />
          </summary>
          <div className="peta-direktori-isi">
            <label className="peta-cari">
              <Search size={16} />
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Nama fakultas atau gedung"
                aria-label="Cari gedung"
              />
            </label>
            {daftar.length ? (
              <div className="peta-direktori-grid">
                {daftar.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={l.id === aktif.id}
                    onClick={() => pilih(l)}
                  >
                    <i style={{ background: l.warna }} />
                    <span>{l.nama}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p>Gedung tidak ditemukan.</p>
            )}
          </div>
        </details>
      </section>

      <section
        aria-labelledby="judul-gedung-aktif"
        className="peta-kartu peta-detail"
        style={{ "--warna-gedung": aktif.warna } as CSSProperties}
      >
        <div className="peta-detail-kepala">
          <span className="peta-ikon">
            <Building2 size={20} strokeWidth={1.7} />
          </span>
          <div>
            <p>
              {isRektor ? "Balairung · Kantor Pusat Universitas" : aktif.jenis}
            </p>
            <h2
              id="judul-gedung-aktif"
              aria-live="polite"
              tabIndex={-1}
              ref={judulDetail}
            >
              {aktif.nama}
            </h2>
          </div>
        </div>
        <a href="#denah-kampus-kartu" className="peta-kembali">
          Kembali ke peta
        </a>
        <fieldset className="peta-tab" aria-label="Informasi gedung">
          {tabAktif.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </fieldset>
        <div className="peta-isi-panel" key={`${aktif.id}-${tab}`}>
          <IsiPanel tab={tab} unit={aktif} data={data} />
        </div>
      </section>
    </div>
  );
}
