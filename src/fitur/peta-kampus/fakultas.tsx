"use client";

import {
  ArrowUpRight,
  BookOpen,
  ClipboardList,
  FileText,
  Target,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useState } from "react";
import { Lencana } from "@/komponen/angka";
import { miliar, persen, rupiah } from "@/lib/format";
import { rute } from "@/lib/menu";
import type { DataPeta, KeuanganUnit } from "./data";
import { AngkaPeta, cacah, DiagramBatang, type Sumber } from "./diagram";
import { type Lokasi, sumberUkt } from "./lokasi";
import { kurikulumPublik, laporanGeografi, mahasiswaPublik } from "./publik";
import uktAdmisi from "./ukt-admisi-2026.json";

const namaBulan = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const namaJenjang: Record<string, string> = {
  SV: "D4",
  S1: "S1",
  S2: "S2",
  S3: "S3",
  Profesi: "Prof.",
  Spesialis: "Spes.",
};

export function jejakSnapshot(
  s: { id: string; label: Sumber["label"] },
  periode: string,
): Sumber {
  return {
    label: s.label,
    snapshot: `${periode} · ${s.id}`,
    judul: "Snapshot aktif Satu Kampus",
    url: rute.sumber,
  };
}

export function KosongPeta({ judul, isi }: { judul: string; isi: string }) {
  return (
    <div className="peta-kosong">
      <FileText size={19} aria-hidden="true" />
      <h3>{judul}</h3>
      <p>{isi}</p>
    </div>
  );
}

function Periode({ judul, sumber }: { judul: string; sumber: Sumber }) {
  return (
    <div className="peta-periode">
      <span>{judul}</span>
      <Lencana label={sumber.label} />
    </div>
  );
}

export function Mahasiswa({ unit, data }: { unit: Lokasi; data: DataPeta }) {
  const akademik = data.akademik;
  const tahun = akademik?.tahunMahasiswa;
  const jenjang = Object.entries(akademik?.unit[unit.id]?.jenjang ?? {});
  const [pilihan, setPilihan] = useState("");
  const publik = mahasiswaPublik[unit.id];
  if (publik) {
    const sumber: Sumber = {
      label: "Resmi",
      snapshot: publik.periode,
      judul: publik.judul,
      url: publik.url,
    };
    const rincian = publik.rincian ?? [];
    const dipilih = rincian.find(([nama]) => nama === pilihan) ?? rincian[0];
    return (
      <>
        <Periode judul={publik.periode} sumber={sumber} />
        <AngkaPeta
          kartu
          nama="Mahasiswa aktif"
          nilai={publik.total}
          tampil={cacah(publik.total)}
          sumber={sumber}
          rumus="Jumlah mahasiswa aktif sebagaimana diterbitkan unit untuk periode ini."
        />
        {publik.cakupan && <p className="hint">{publik.cakupan}</p>}
        {dipilih && (
          <>
            <h3>Sebaran per jenjang</h3>
            <DiagramBatang
              judul="Jumlah mahasiswa per jenjang"
              aktif={dipilih[0]}
              pilih={setPilihan}
              titik={rincian.map(([id, nilai]) => ({
                id,
                nama: id,
                nilai,
                tampil: `${cacah(nilai)} mahasiswa`,
              }))}
            />
            <div className="peta-bacaan">
              <span>{dipilih[0]}</span>
              <AngkaPeta
                nama={`Mahasiswa aktif ${dipilih[0]}`}
                nilai={dipilih[1]}
                tampil={`${cacah(dipilih[1])} mahasiswa`}
                sumber={sumber}
                rumus="Jumlah mahasiswa pada jenjang yang dipilih, sesuai publikasi unit."
              />
            </div>
          </>
        )}
        <a href={publik.url} target="_blank" rel="noreferrer" className="plain">
          Buka sumber resmi <ArrowUpRight size={15} />
        </a>
        {akademik?.unit[unit.id] && (
          <Link className="plain" href={`${rute.akademik}?unit=${unit.id}`}>
            Rincian prodi dari snapshot <ArrowUpRight size={15} />
          </Link>
        )}
      </>
    );
  }
  if (!akademik || !tahun || !jenjang.length)
    return (
      <KosongPeta
        judul="Agregat mahasiswa belum tersedia"
        isi="Jumlah mahasiswa dan penerima KIP diambil dari snapshot akademik aktif."
      />
    );
  const sumber = jejakSnapshot(akademik, `TA ${tahun}`);
  const jenis = jenjang.find(([nama]) => nama === pilihan) ?? jenjang[0];
  const aktif = jenjang.reduce((total, [, v]) => total + v.aktif, 0);
  const kip = jenjang.reduce((total, [, v]) => total + v.kip, 0);
  return (
    <>
      <Periode judul={`Tahun akademik ${tahun}`} sumber={sumber} />
      <div className="peta-metrik-grid">
        <AngkaPeta
          kartu
          nama="Mahasiswa aktif"
          nilai={aktif}
          tampil={cacah(aktif)}
          sumber={sumber}
          rumus="Jumlah mahasiswa aktif seluruh jenjang di unit ini."
        />
        <AngkaPeta
          kartu
          nama="Penerima KIP"
          nilai={kip}
          tampil={cacah(kip)}
          sumber={sumber}
          rumus="Jumlah penerima KIP seluruh jenjang di unit ini."
        />
      </div>
      <h3>Sebaran per jenjang</h3>
      <DiagramBatang
        judul="Jumlah mahasiswa per jenjang"
        aktif={jenis[0]}
        pilih={setPilihan}
        titik={jenjang.map(([id, v]) => ({
          id,
          nama: namaJenjang[id] ?? id,
          nilai: v.aktif,
          tampil: `${cacah(v.aktif)} mahasiswa`,
        }))}
      />
      <div className="peta-bacaan">
        <span>{jenis[0]}</span>
        <AngkaPeta
          nama={`Mahasiswa aktif ${jenis[0]}`}
          nilai={jenis[1].aktif}
          tampil={`${cacah(jenis[1].aktif)} mahasiswa`}
          sumber={sumber}
          rumus="Jumlah mahasiswa aktif di jenjang yang dipilih."
        />
      </div>
      <Link className="plain" href={`${rute.akademik}?unit=${unit.id}`}>
        Buka rincian akademik <ArrowUpRight size={15} />
      </Link>
    </>
  );
}

export function Kurikulum({ unit, data }: { unit: Lokasi; data: DataPeta }) {
  const daftar = data.akademik?.unit[unit.id]?.prodi ?? [];
  const [jenjang, pilihJenjang] = useState("");
  const jenjangAda = [...new Set(daftar.map((p) => p.jenjang))];
  const program = daftar.filter((p) => !jenjang || p.jenjang === jenjang);
  const panduan = kurikulumPublik[unit.id];
  return (
    <>
      <div className="peta-periode">
        <span>Dokumen dan program studi</span>
        {data.akademik && <Lencana label={data.akademik.label} />}
      </div>
      <a
        className="peta-kartu-tautan"
        href={panduan?.url ?? unit.situs}
        target="_blank"
        rel="noreferrer"
      >
        <BookOpen size={18} />
        <span>
          <strong>
            {panduan?.nama ?? `Situs resmi ${unit.jenis.toLowerCase()}`}
          </strong>
          <small>
            {panduan
              ? "Kurikulum dan struktur mata kuliah"
              : "Publikasi dan informasi akademik"}
          </small>
        </span>
        <ArrowUpRight size={15} />
      </a>
      {daftar.length > 0 && (
        <>
          <label className="peta-select">
            Jenjang program{" "}
            <select
              value={jenjang}
              onChange={(e) => pilihJenjang(e.target.value)}
            >
              <option value="">Semua jenjang</option>
              {jenjangAda.map((j) => (
                <option key={j}>{j}</option>
              ))}
            </select>
          </label>
          <ul className="peta-daftar peta-daftar-scroll">
            {program.map((p) => (
              <li key={p.id}>
                <span>{p.nama}</span>
                <b>{p.jenjang}</b>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="hint">
        Rincian mata kuliah dan SKS mengikuti dokumen akademik masing-masing
        program.
      </p>
    </>
  );
}

export function Tarif({ unit, data }: { unit: Lokasi; data: DataPeta }) {
  const tarifPublik: Record<string, Record<string, number[]>> = uktAdmisi;
  const prodi = tarifPublik[unit.id];
  const [lihatSnapshot, setLihatSnapshot] = useState(false);
  const tersediaDiSnapshot =
    (data.akademik?.unit[unit.id]?.tarif.length ?? 0) > 0;
  return (
    <>
      {prodi && tersediaDiSnapshot && (
        <div className="peta-mini-alih">
          <button
            type="button"
            aria-pressed={!lihatSnapshot}
            onClick={() => setLihatSnapshot(false)}
          >
            Admisi 2026/2027
          </button>
          <button
            type="button"
            aria-pressed={lihatSnapshot}
            onClick={() => setLihatSnapshot(true)}
          >
            Snapshot akademik
          </button>
        </div>
      )}
      {prodi && !lihatSnapshot ? (
        <TarifAdmisi prodi={prodi} />
      ) : (
        <TarifSnapshot unit={unit} data={data} />
      )}
      <a className="plain" href={sumberUkt} target="_blank" rel="noreferrer">
        Informasi biaya pendidikan UGM <ArrowUpRight size={15} />
      </a>
    </>
  );
}

function TarifAdmisi({ prodi }: { prodi: Record<string, number[]> }) {
  const nama = Object.keys(prodi);
  const [dipilih, pilih] = useState(nama[0]);
  const sumber: Sumber = {
    label: "Resmi",
    snapshot: "TA 2026/2027 · SNBP, SNBT, dan Seleksi Mandiri",
    judul: "Admisi UGM · UKT Tahun 2026",
    url: sumberUkt,
  };
  return (
    <>
      <Periode judul="UKT per semester · TA 2026/2027" sumber={sumber} />
      <label className="peta-select">
        Program studi{" "}
        <select value={dipilih} onChange={(e) => pilih(e.target.value)}>
          {nama.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <ul className="peta-daftar">
        {[1, 2, 3, 4, 5, 6].map((kelompok) => {
          const nilai = prodi[dipilih][kelompok - 1];
          return (
            <li key={kelompok}>
              <span>Kelompok {kelompok}</span>
              <AngkaPeta
                nama={`UKT ${dipilih} kelompok ${kelompok}`}
                nilai={nilai}
                tampil={rupiah(nilai)}
                sumber={sumber}
                rumus="Tarif per semester tercantum pada tabel UKT resmi untuk program studi dan kelompok ini."
              />
            </li>
          );
        })}
      </ul>
      <p className="hint">
        SNBP, SNBT, dan Seleksi Mandiri. Nominal UKT per semester.
      </p>
    </>
  );
}

function TarifSnapshot({ unit, data }: { unit: Lokasi; data: DataPeta }) {
  const akademik = data.akademik;
  const u = akademik?.unit[unit.id];
  const tersedia = new Set(u?.tarif.map((t) => t.prodi));
  const prodi = u?.prodi.filter((p) => tersedia.has(p.id)) ?? [];
  const [dipilih, pilih] = useState("");
  const id = prodi.find((p) => p.id === dipilih)?.id ?? prodi[0]?.id;
  const tarif = u?.tarif.filter((t) => t.prodi === id) ?? [];
  return (
    <>
      {akademik?.tahunUkt && tarif.length > 0 ? (
        <>
          <div className="peta-periode">
            <span>UKT per semester · TA {akademik.tahunUkt}</span>
          </div>
          <label className="peta-select">
            Program studi{" "}
            <select value={id} onChange={(e) => pilih(e.target.value)}>
              {prodi.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.jenjang} · {p.nama}
                </option>
              ))}
            </select>
          </label>
          <ul className="peta-daftar peta-daftar-scroll">
            {tarif.map((t) => (
              <li key={`${t.jalur}-${t.kelompok}`}>
                <span>
                  {t.jalur}
                  {t.kelompok != null && ` · Kel. ${t.kelompok}`}
                </span>
                <div>
                  <AngkaPeta
                    nama={`UKT ${t.jalur}${t.kelompok != null ? ` kelompok ${t.kelompok}` : ""}`}
                    nilai={t.nilai}
                    tampil={rupiah(t.nilai)}
                    sumber={{
                      ...jejakSnapshot(akademik, `TA ${akademik.tahunUkt}`),
                      label: t.label,
                    }}
                    rumus="Tarif per semester untuk program studi, jalur, dan kelompok UKT yang dipilih."
                  />{" "}
                  <Lencana label={t.label} />
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <KosongPeta
          judul="Tarif unit belum tersedia"
          isi="Tarif muncul setelah data program studi dan UKT tersedia di snapshot akademik."
        />
      )}
    </>
  );
}

export function periodeTerbaru(tahun: KeuanganUnit | undefined) {
  return Object.keys(tahun ?? {})
    .map(Number)
    .sort((a, b) => b - a);
}

type BidangKeuangan = "pendapatan" | "beban" | "anggaran";
function jumlah(seri: KeuanganUnit[number], kolom: BidangKeuangan) {
  const isi = seri.flatMap((b) => (b[kolom] == null ? [] : [b[kolom]]));
  return isi.length ? isi.reduce((a, b) => a + b, 0) : null;
}

export function Keuangan({ unit, data }: { unit: Lokasi; data: DataPeta }) {
  const keuangan = data.keuangan;
  const semuaTahun = keuangan?.unit[unit.id];
  const tahunAda = periodeTerbaru(semuaTahun);
  const [pilihan, pilihTahun] = useState(tahunAda[0]);
  const [jenis, pilihJenis] = useState<"pendapatan" | "beban">("beban");
  const [bulan, pilihBulan] = useState("0");
  const seri = semuaTahun?.[pilihan];
  if (!keuangan || !seri)
    return (
      <KosongPeta
        judul="Keuangan unit belum tersedia"
        isi="Pendapatan, beban, dan anggaran tampil setelah data unit dimuat pada snapshot keuangan."
      />
    );
  const sumber = jejakSnapshot(keuangan, `Tahun buku ${pilihan}`);
  const angkaBulan = seri[Number(bulan)][jenis];
  const jenisNama = jenis === "beban" ? "Beban" : "Pendapatan";
  return (
    <>
      <Periode judul="Keuangan unit" sumber={sumber} />
      <label className="peta-select">
        Tahun buku{" "}
        <select
          value={pilihan}
          onChange={(e) => pilihTahun(Number(e.target.value))}
        >
          {tahunAda.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="peta-metrik-grid">
        {(["pendapatan", "beban"] as const).map((j) => {
          const n = jumlah(seri, j);
          const nama = j === "beban" ? "Beban" : "Pendapatan";
          return n == null ? (
            <div className="peta-metrik" key={j}>
              <small>{nama}</small>
              <strong>Belum tersedia</strong>
            </div>
          ) : (
            <AngkaPeta
              kartu
              key={j}
              nama={nama}
              nilai={n}
              tampil={miliar(n)}
              sumber={sumber}
              rumus={`Penjumlahan semua pos ${j} yang tercatat untuk unit dan tahun buku ini.`}
            />
          );
        })}
      </div>
      <div className="peta-periode">
        <h3>Tren bulanan</h3>
        <div className="peta-mini-alih">
          {(["beban", "pendapatan"] as const).map((j) => (
            <button
              type="button"
              key={j}
              aria-pressed={j === jenis}
              onClick={() => pilihJenis(j)}
            >
              {j === "beban" ? "Beban" : "Pendapatan"}
            </button>
          ))}
        </div>
      </div>
      <DiagramBatang
        judul={`Tren bulanan ${jenis}`}
        aktif={bulan}
        pilih={pilihBulan}
        titik={seri.map((b, i) => ({
          id: String(i),
          nama: namaBulan[i],
          nilai: b[jenis],
          tampil: b[jenis] == null ? "belum tersedia" : rupiah(b[jenis]),
        }))}
      />
      <div className="peta-bacaan">
        <span>
          {namaBulan[Number(bulan)]} {pilihan}
        </span>
        {angkaBulan == null ? (
          <strong>Belum tersedia</strong>
        ) : (
          <AngkaPeta
            nama={jenisNama}
            nilai={angkaBulan}
            tampil={rupiah(angkaBulan)}
            sumber={sumber}
            rumus={`Jumlah ${jenis} di unit pada ${namaBulan[Number(bulan)]}.`}
          />
        )}
      </div>
      <Link
        className="plain"
        href={`${rute.keuangan}?tahun=${pilihan}&unit=${unit.id}`}
      >
        Buka analisis keuangan <ArrowUpRight size={15} />
      </Link>
    </>
  );
}

export function Serapan({ id, data }: { id: string; data: DataPeta }) {
  const keuangan = data.keuangan;
  const semuaTahun = keuangan?.unit[id];
  const tahunAda = periodeTerbaru(semuaTahun);
  const [tahun, pilihTahun] = useState(tahunAda[0]);
  const seri = semuaTahun?.[tahun];
  if (!keuangan || !seri) return null;
  const sumber = jejakSnapshot(keuangan, `Tahun buku ${tahun}`);
  const beban = jumlah(seri, "beban");
  const anggaran = seri.some((b) => b.beban != null && b.anggaran == null)
    ? null
    : jumlah(seri, "anggaran");
  const serapan =
    beban != null && anggaran != null && anggaran > 0
      ? (100 * beban) / anggaran
      : null;
  return (
    <div className="peta-serapan">
      <Periode judul="Indikator operasional" sumber={sumber} />
      <label className="peta-select">
        Tahun buku{" "}
        <select
          value={tahun}
          onChange={(e) => pilihTahun(Number(e.target.value))}
        >
          {tahunAda.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="peta-bacaan">
        <span>Serapan anggaran</span>
        {serapan === null ? (
          <strong>Anggaran belum lengkap</strong>
        ) : (
          <AngkaPeta
            nama="Serapan anggaran"
            nilai={serapan}
            tampil={persen(serapan)}
            sumber={sumber}
            rumus="Beban tercatat dibagi anggaran lengkap pada cakupan yang sama, dikali 100%."
          />
        )}
      </div>
      {serapan !== null && (
        <div className="peta-garis-capaian" aria-hidden="true">
          <i
            style={
              {
                "--panjang": `${Math.min(100, Math.max(0, serapan))}%`,
              } as CSSProperties
            }
          />
        </div>
      )}
    </div>
  );
}

export function Agenda({
  mode,
  unit,
}: {
  mode: "Rencana dekan" | "Permohonan fakultas";
  unit: Lokasi;
}) {
  const rencana = mode === "Rencana dekan";
  if (rencana && unit.id === "geografi")
    return (
      <>
        <div className="peta-periode">
          <span>Agenda yang diterbitkan · 2025</span>
          <Lencana label="Resmi" />
        </div>
        <div className="peta-akordeon">
          <details>
            <summary>
              <Target size={15} />
              <span>Promosi pascasarjana terjadwal</span>
            </summary>
            <p>
              Fakultas menjadwalkan promosi program pascasarjana untuk
              memperluas jangkauan kepada calon mahasiswa.
            </p>
          </details>
          <details>
            <summary>
              <Target size={15} />
              <span>Jalur percepatan sarjana ke magister</span>
            </summary>
            <p>
              Fakultas mengembangkan jalur Fast Track untuk melanjutkan studi
              dari sarjana ke magister.
            </p>
          </details>
          <details>
            <summary>
              <Target size={15} />
              <span>Kerja sama gelar ganda</span>
            </summary>
            <p>
              Program pascasarjana mengembangkan kemitraan pendidikan dengan
              universitas di luar negeri.
            </p>
          </details>
        </div>
        <a
          className="plain"
          href={`${laporanGeografi}#page=9`}
          target="_blank"
          rel="noreferrer"
        >
          Laporan Dekan 2025 <ArrowUpRight size={15} />
        </a>
      </>
    );
  const isi = rencana
    ? [
        {
          nama: "Peninjauan kurikulum",
          status: "Triwulan I–II",
          detail:
            "Contoh agenda untuk mengevaluasi capaian pembelajaran dan menyusun dokumen peninjauan program studi.",
        },
        {
          nama: "Penguatan fasilitas pembelajaran",
          status: "Triwulan III–IV",
          detail:
            "Contoh rencana pendataan kebutuhan ruang dan peralatan, diikuti penilaian kesiapan dan pendanaan.",
        },
      ]
    : [
        {
          nama: "Usulan peralatan pembelajaran",
          status: "Draf",
          detail:
            "Contoh permohonan yang memuat kebutuhan, perkiraan biaya, dan unit penanggung jawab.",
        },
        {
          nama: "Usulan penyesuaian anggaran",
          status: "Telaah",
          detail:
            "Contoh permohonan untuk menelaah pergeseran pagu beserta alasan dan dampaknya.",
        },
      ];
  const Simbol = rencana ? Target : ClipboardList;
  return (
    <>
      <div className="peta-periode">
        <span>{mode}</span>
        <span className="peta-label-contoh">Contoh</span>
      </div>
      <p className="hint">
        Data internal unit belum tersedia. Item berikut memperlihatkan format
        yang dapat ditampilkan.
      </p>
      <div className="peta-akordeon">
        {isi.map((a) => (
          <details key={a.nama}>
            <summary>
              <Simbol size={15} />
              <span>{a.nama}</span>
              <b>{a.status}</b>
            </summary>
            <p>{a.detail}</p>
          </details>
        ))}
      </div>
    </>
  );
}

export function KpiFakultas({ unit, data }: { unit: Lokasi; data: DataPeta }) {
  const [dipilih, pilih] = useState("0");
  const sasaran = [
    {
      id: "0",
      nama: "Kerja sama",
      panjang: "Kerja sama program studi",
      target: 36,
      hasil: 82,
    },
    {
      id: "1",
      nama: "Publikasi",
      panjang: "Publikasi mahasiswa doktoral",
      target: 17,
      hasil: 7,
    },
    {
      id: "2",
      nama: "Diseminasi",
      panjang: "Karya transdisiplin yang didiseminasikan",
      target: 25,
      hasil: 4,
    },
  ];
  const aktif = sasaran.find((s) => s.id === dipilih) ?? sasaran[0];
  const sumber: Sumber = {
    label: "Resmi",
    snapshot: "Target 2025 · realisasi s.d. triwulan II",
    judul: "Laporan Dekan Fakultas Geografi 2025 · halaman 25",
    url: `${laporanGeografi}#page=25`,
  };
  return (
    <>
      {unit.id === "geografi" ? (
        <>
          <Periode
            judul="Target 2025 · realisasi s.d. triwulan II"
            sumber={sumber}
          />
          <DiagramBatang
            judul="Realisasi terhadap target tahunan"
            aktif={dipilih}
            pilih={pilih}
            titik={sasaran.map((s) => ({
              id: s.id,
              nama: s.nama,
              nilai: (100 * s.hasil) / s.target,
              tampil: persen((100 * s.hasil) / s.target),
            }))}
          />
          <h3>{aktif.panjang}</h3>
          <div className="peta-metrik-grid">
            <AngkaPeta
              kartu
              nama="Target tahunan"
              nilai={aktif.target}
              tampil={cacah(aktif.target)}
              sumber={sumber}
              rumus="Target tahunan yang tercantum di laporan dekan."
            />
            <AngkaPeta
              kartu
              nama="Realisasi"
              nilai={aktif.hasil}
              tampil={cacah(aktif.hasil)}
              sumber={sumber}
              rumus="Capaian sampai triwulan II tahun 2025 yang tercatat dalam laporan dekan."
            />
          </div>
        </>
      ) : (
        <KosongPeta
          judul="KPI strategis unit belum tersedia"
          isi="Target dan realisasi tahunan akademik, riset, dan layanan perlu dimuat dari dokumen kinerja unit."
        />
      )}
      <Serapan id={unit.id} data={data} />
    </>
  );
}
