"use client";

import { useEffect, useState } from "react";
import { Angka } from "@/komponen/angka";
import { useRuang } from "@/komponen/ruang-kerja";
import { miliar, persen, rupiah } from "@/lib/format";
import { rute } from "@/lib/menu";
import type { ModePeluncuran } from "@/lib/simulator";
import { muatPendanaan } from "./aksi-pendanaan";
import { opsiOperasional } from "./operasional";

import { NAMA_PAKET_PENDANAAN, NAMA_TUAS_PENDANAAN } from "./pilihan-pendanaan";

type HasilPendanaan = NonNullable<Awaited<ReturnType<typeof muatPendanaan>>>;

const bilangan = new Intl.NumberFormat("id-ID");
const uang = (nilai: number) =>
  Math.abs(nilai) < 100_000_000 ? rupiah(nilai) : miliar(nilai);
const rumusUkt =
  "2 × [(mahasiswa umum × tarif umum) + (mahasiswa KIP × tarif KIP)] × faktor pertumbuhan mahasiswa dan tarif. IPI di luar UKT tahunan.";
const rumusDefisit =
  "Maksimum antara Rp0 dan celah UKT Rp0 dikurangi saldo operasi sebelum kebijakan dan tambahan dana yang dipakai.";
const rumusCelah =
  "UKT tahunan yang hilang dari kelompok dan angkatan yang dibebaskan pada tahun terkait.";
const rumusDefisitAwal =
  "Maksimum antara Rp0 dan celah pembebasan UKT dikurangi saldo sebelum kebijakan.";
const kolomSaldo = [
  { kunci: "celah", nama: "Celah UKT Rp0", rumus: rumusCelah },
  { kunci: "defisitAwal", nama: "Defisit awal", rumus: rumusDefisitAwal },
  {
    kunci: "tambahan",
    nama: "Dana tambahan",
    rumus:
      "Penghematan, penerimaan tambahan, dan imbal hasil dana abadi yang dipakai menutup celah UKT Rp0. Alokasi surplus dasar sudah termasuk dalam saldo sebelum kebijakan.",
  },
  { kunci: "defisit", nama: "Defisit tersisa", rumus: rumusDefisit },
  {
    kunci: "saldo",
    nama: "Saldo akhir",
    rumus:
      "Saldo sebelum kebijakan dikurangi celah pembebasan UKT, ditambah dana tambahan yang dipakai.",
  },
  {
    kunci: "cadangan",
    nama: "Cadangan akhir",
    rumus:
      "Saldo cadangan pada akhir tahun sebelumnya ditambah saldo operasi akhir tahun ini.",
  },
] as const;

function angkaProyeksi(
  data: HasilPendanaan,
  tahun: number,
  judul: string,
  nilai: number,
  rumus: string,
  jumlah = false,
) {
  return (
    <Angka
      judul={`${judul} ${tahun}`}
      angka={{
        nilai,
        label: "Estimasi",
        rumus,
        sumber: { judul: "Snapshot aktif · Sumber data", url: rute.sumber },
        snapshot: data.snapshotIds.join(" · "),
      }}
      tampilan={jumlah ? bilangan.format(nilai) : uang(nilai)}
      tampilanDetail={
        jumlah ? `${bilangan.format(nilai)} mahasiswa` : rupiah(nilai)
      }
      labelTerpisah
    />
  );
}

export function ProyeksiPendanaan({ awal }: { awal: HasilPendanaan | null }) {
  const { indeks, hemat, tekan } = useRuang();
  const [data, setData] = useState(awal);
  const [gagalUntuk, setGagalUntuk] = useState<string>();
  const [percobaan, setPercobaan] = useState(0);
  const [mode, setMode] = useState<ModePeluncuran>("semuaAngkatan");
  const [tahun, setTahun] = useState<number>();
  const permintaan = [indeks, hemat, tekan, percobaan].join(":");
  const gagal = gagalUntuk === permintaan;
  const sesuai =
    data?.pilihan.indeks === indeks &&
    data.pilihan.hemat === hemat &&
    data.pilihan.tekan === tekan;

  useEffect(() => {
    if (sesuai) return;
    let abaikan = false;
    const tunggu = window.setTimeout(() => {
      void muatPendanaan({ indeks, hemat, tekan })
        .then((hasil) => {
          if (abaikan) return;
          setGagalUntuk(hasil ? undefined : permintaan);
          if (hasil) setData(hasil);
        })
        .catch(() => {
          if (!abaikan) setGagalUntuk(permintaan);
        });
    }, 180);
    return () => {
      abaikan = true;
      window.clearTimeout(tunggu);
    };
  }, [sesuai, indeks, hemat, tekan, permintaan]);

  const daftar = data?.mode[mode];
  const baris =
    daftar?.find((h) => h.tahun === tahun) ??
    daftar?.find((h) => h.porsiRp0 >= 1) ??
    daftar?.at(-1);
  const pesan =
    gagal && !sesuai
      ? "Proyeksi untuk pengaturan ini belum dapat dihitung. Periksa snapshot akademik dan keuangan, lalu coba lagi."
      : !sesuai
        ? "Memperbarui proyeksi…"
        : undefined;

  return (
    <section
      className="panel space pendanaan"
      aria-labelledby="judul-proyeksi-ukt"
    >
      <div className="rowhead">
        <div>
          <h2 id="judul-proyeksi-ukt">Proyeksi per tahun</h2>
          {data && (
            <p>
              {NAMA_PAKET_PENDANAAN[data.pilihan.indeks]} · Basis mahasiswa TA{" "}
              {data.taDasar} ({data.labelSnapshot.akademik}) dan keuangan{" "}
              {data.tahunBuku} ({data.labelSnapshot.keuangan})
            </p>
          )}
        </div>
        <div className="controls pendanaan-filter">
          <label>
            Cakupan peluncuran
            <select
              value={mode}
              onChange={(e) =>
                setMode(
                  e.target.value === "angkatanBaru"
                    ? "angkatanBaru"
                    : "semuaAngkatan",
                )
              }
            >
              <option value="semuaAngkatan">Semua angkatan</option>
              <option value="angkatanBaru">Mulai angkatan baru</option>
            </select>
          </label>
          {baris && (
            <label>
              Tahun proyeksi
              <select
                value={baris.tahun}
                onChange={(e) => setTahun(Number(e.target.value))}
              >
                {daftar?.map((h) => (
                  <option key={h.tahun}>{h.tahun}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
      <div role="status">
        {pesan && <p className="hint">{pesan}</p>}
        {gagal && !sesuai && (
          <button
            className="btn"
            type="button"
            onClick={() => {
              setPercobaan((n) => n + 1);
            }}
          >
            Coba hitung lagi
          </button>
        )}
      </div>
      {data && baris && daftar && (
        <div
          className="pendanaan-isi"
          aria-busy={!sesuai && !gagal}
          hidden={!sesuai && gagal}
        >
          <TabelSubsidiSilang data={data} baris={baris} />
          <RingkasanTahun data={data} baris={baris} />
          <section
            className="tablewrap"
            aria-label="Tabel saldo proyeksi tahunan"
          >
            <table className="pendanaan-table">
              <caption className="sr-only">
                Pendanaan dan cadangan per tahun
              </caption>
              <thead>
                <tr>
                  <th scope="col">Tahun</th>
                  {kolomSaldo.map(({ nama }) => (
                    <th scope="col" key={nama}>
                      {nama}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {daftar.map((h) => (
                  <tr key={h.tahun} data-aktif={h.tahun === baris.tahun}>
                    <th scope="row">
                      <button
                        type="button"
                        className="pendanaan-tahun"
                        aria-label={`Lihat rincian ${h.tahun}`}
                        aria-pressed={h.tahun === baris.tahun}
                        onClick={() => setTahun(h.tahun)}
                      >
                        {h.tahun}
                      </button>
                    </th>
                    {kolomSaldo.map(({ kunci, nama, rumus }) => {
                      const nilai = h[kunci];
                      const kurang =
                        nilai < 0 ||
                        (nilai > 0 &&
                          (kunci === "defisitAwal" || kunci === "defisit"));
                      return (
                        <td
                          key={kunci}
                          className={kurang ? "negative" : undefined}
                        >
                          {angkaProyeksi(data, h.tahun, nama, nilai, rumus)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <OpsiDefisitOperasional data={data} baris={baris} />
          <OpsiPendanaan baris={baris} indeks={data.pilihan.indeks} />
        </div>
      )}
    </section>
  );
}

type Tahun = HasilPendanaan["mode"]["semuaAngkatan"][number];

function TabelSubsidiSilang({
  data,
  baris,
}: {
  data: HasilPendanaan;
  baris: Tahun;
}) {
  const { saldo, untukOperasional } = baris.subsidiSilang;
  const cukup = saldo >= 0;
  const angka = (label: string, nilai: number, rumus: string) =>
    angkaProyeksi(data, baris.tahun, label, nilai, rumus);
  const saldoOperasi =
    baris.defisit > 0
      ? "Defisit operasional"
      : baris.saldo > 0
        ? "Surplus operasional"
        : "Operasional impas";

  return (
    <section className="ukt-keputusan" aria-labelledby="judul-keputusan-ukt">
      <div className="ukt-keputusan-kepala">
        <div>
          <h3 id="judul-keputusan-ukt">
            Kelayakan subsidi silang · {baris.tahun}
          </h3>
          <p>
            {persen(baris.porsiRp0 * 100)} mahasiswa S1 Reguler diproyeksikan
            membayar UKT Rp0
          </p>
        </div>
        <strong className="ukt-keputusan-status" data-cukup={cukup}>
          {cukup ? "Bisa dilaksanakan" : "Perlu tambahan dana"}
        </strong>
      </div>
      <table
        className="ukt-tabel-keputusan"
        aria-label={`Perhitungan subsidi silang ${baris.tahun}`}
      >
        <thead>
          <tr>
            <th scope="col">Komponen</th>
            <th scope="col">Nilai tahunan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              Kebutuhan UKT Rp0
              <span>S1 Reguler yang masuk jadwal pembebasan</span>
            </th>
            <td>{angka("Kebutuhan UKT Rp0", baris.celah, rumusCelah)}</td>
          </tr>
          <tr>
            <th scope="row">
              Kelompok subsidi silang
              <span>Non-S1 Reguler + seluruh mahasiswa IUP</span>
            </th>
            <td>
              {angka(
                "Penerimaan kelompok subsidi silang",
                baris.nonReguler.ukt,
                rumusUkt,
              )}
            </td>
          </tr>
          <tr className="ukt-tabel-hasil" data-cukup={cukup}>
            <th scope="row">
              {saldo > 0
                ? "Surplus subsidi silang"
                : saldo < 0
                  ? "Defisit subsidi silang"
                  : "Subsidi silang impas"}
              <span>
                Penerimaan kelompok subsidi silang dikurangi kebutuhan UKT Rp0
              </span>
            </th>
            <td>
              {angka(
                "Saldo subsidi silang",
                saldo,
                "Penerimaan UKT kelompok Non-S1 Reguler dan seluruh IUP dikurangi kebutuhan UKT Rp0 pada tahun proyeksi.",
              )}
            </td>
          </tr>
          <tr>
            <th scope="row">
              Dialokasikan untuk operasional
              <span>Sisa positif setelah kebutuhan UKT Rp0</span>
            </th>
            <td>
              {angka(
                "Alokasi untuk operasional",
                untukOperasional,
                "Seluruh surplus subsidi silang dialokasikan untuk operasional. Jika subsidi silang defisit atau impas, alokasi Rp0.",
              )}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="ukt-keputusan-operasi" data-defisit={baris.defisit > 0}>
        <div>
          <strong>{saldoOperasi} setelah paket aktif</strong>
          <p>
            Penerimaan subsidi silang sudah tercatat dalam anggaran universitas.
            Saldo operasi mencakup seluruh pendapatan dan beban.
          </p>
          {baris.defisit > 0 && (
            <a href="#opsi-operasional-ukt">
              Lihat opsi tambahan untuk operasional
            </a>
          )}
        </div>
        {angka(
          "Saldo operasional setelah paket aktif",
          baris.saldo,
          "Saldo sebelum kebijakan dikurangi kebutuhan UKT Rp0, ditambah efisiensi dan sumber pendanaan tambahan yang terpakai pada paket aktif. Alokasi UKT hanya mengalihkan penggunaan penerimaan yang sudah tercatat.",
        )}
      </div>
      <p className="ukt-keputusan-asumsi">
        Kelayakan pada tabel memakai asumsi penerimaan UKT kelompok subsidi
        silang dapat dialokasikan untuk kebijakan ini.
      </p>
    </section>
  );
}

function OpsiDefisitOperasional({
  data,
  baris,
}: {
  data: HasilPendanaan;
  baris: Tahun;
}) {
  const opsi = opsiOperasional(baris.defisit);
  if (!opsi.length) return null;

  return (
    <section
      className="pendanaan-opsi space"
      aria-labelledby="judul-operasional-ukt"
      id="opsi-operasional-ukt"
    >
      <div className="ukt-operasi-kepala">
        <div>
          <h3 id="judul-operasional-ukt">
            Opsi tambahan untuk defisit operasional · {baris.tahun}
          </h3>
          <p className="hint">
            Pilih cara mencapai impas setelah paket aktif. Nominal berikut
            adalah target yang perlu divalidasi terhadap anggaran dan penerimaan
            baru.
          </p>
        </div>
        <div className="ukt-operasi-target">
          <span>Target tambahan</span>
          {angkaProyeksi(
            data,
            baris.tahun,
            "Target tambahan untuk impas",
            baris.defisit,
            "Target pendanaan tambahan sama dengan nilai defisit setelah paket aktif.",
          )}
        </div>
      </div>
      <div className="ukt-operasi-daftar">
        {opsi.map((rencana) => (
          <article className="pendanaan-opsi-item" key={rencana.nama}>
            <h4>{rencana.nama}</h4>
            <p>{rencana.uraian}</p>
            <dl className="ukt-operasi-nominal">
              {rencana.belanja > 0 && (
                <div>
                  <dt>Target pengurangan belanja</dt>
                  <dd>{uang(rencana.belanja)}</dd>
                </div>
              )}
              {rencana.penerimaan > 0 && (
                <div>
                  <dt>Target penerimaan bersih</dt>
                  <dd>{uang(rencana.penerimaan)}</dd>
                </div>
              )}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

function RingkasanTahun({
  data,
  baris,
}: {
  data: HasilPendanaan;
  baris: Tahun;
}) {
  const angka = (judul: string, nilai: number, rumus: string, jumlah = false) =>
    angkaProyeksi(data, baris.tahun, judul, nilai, rumus, jumlah);
  const kelompok = [
    {
      id: "reguler",
      judul: "S1 Reguler",
      keterangan: "Target UKT Rp0",
      nilai: baris.reguler,
    },
    {
      id: "lain",
      judul: "Non-S1 Reguler + semua IUP",
      keterangan: "Kelompok sumber subsidi silang",
      nilai: baris.nonReguler,
    },
    {
      id: "total",
      judul: "Total dua kelompok",
      keterangan: "Seluruh mahasiswa dalam basis proyeksi",
      nilai: baris.total,
    },
  ];
  return (
    <div className="pendanaan-rincian">
      <div>
        <h3>Mahasiswa dan UKT tahunan · {baris.tahun}</h3>
        <p className="hint">
          Estimasi dari snapshot aktif sebelum pembebasan UKT. Seluruh mahasiswa
          jalur IUP masuk satu kali ke kelompok kedua.
        </p>
      </div>
      <div className="pendanaan-kelompok">
        {kelompok.map(({ id, judul, keterangan, nilai }) => (
          <article className={`pendanaan-kartu pendanaan-${id}`} key={id}>
            <p className="pendanaan-keterangan">{keterangan}</p>
            <h4>{judul}</h4>
            <dl>
              <div>
                <dt>Total mahasiswa</dt>
                <dd>
                  {angka(
                    `Jumlah mahasiswa ${judul}`,
                    nilai.mahasiswa,
                    "Jumlah mahasiswa pada TA dasar × pertumbuhan mahasiswa tahunan, dibulatkan per kelompok S1 Reguler, IUP, dan lainnya.",
                    true,
                  )}
                </dd>
              </div>
              <div>
                <dt>Total UKT</dt>
                <dd>{angka(`Total UKT ${judul}`, nilai.ukt, rumusUkt)}</dd>
              </div>
            </dl>
            {id === "lain" && (
              <p className="pendanaan-iup">
                Termasuk IUP{" "}
                <strong>
                  {bilangan.format(baris.iup.mahasiswa)} mahasiswa ·{" "}
                  {uang(baris.iup.ukt)}
                </strong>
              </p>
            )}
          </article>
        ))}
      </div>
      <p className="hint">
        UKT tahunan mencakup dua semester dan pembayaran KIP sesuai snapshot.
        Pertumbuhan model {persen(data.pertumbuhanMahasiswa * 100)} mahasiswa
        dan {persen(data.kenaikanTarif * 100)} tarif per tahun. UKT kelompok
        sumber subsidi silang adalah penerimaan dasar. Paket hanya menambah
        kapasitas dari penyesuaian tarif yang memenuhi syarat dan sumber
        tambahan lainnya.
      </p>
      <div className="pendanaan-jembatan">
        <div>
          <h4>Celah pembebasan UKT</h4>
          {angka("Celah pembebasan UKT", baris.celah, rumusCelah)}
          <p>
            {persen(baris.porsiRp0 * 100)} S1 Reguler diproyeksikan membayar Rp0
          </p>
        </div>
        <div>
          <h4>Saldo sebelum kebijakan</h4>
          {angka(
            "Saldo sebelum kebijakan",
            baris.saldoDasar,
            "Pendapatan dasar dikurangi beban dasar pada tahun proyeksi.",
          )}
          <p>Pendapatan dikurangi beban operasi</p>
        </div>
        <div data-defisit={baris.defisitAwal > 0}>
          <h4>Defisit tanpa opsi</h4>
          {angka("Defisit tanpa opsi", baris.defisitAwal, rumusDefisitAwal)}
          <p>Setelah UKT Rp0, sebelum tambahan dana</p>
        </div>
        <div data-defisit={baris.defisit > 0}>
          <h4>Defisit setelah paket</h4>
          {angka("Defisit setelah paket", baris.defisit, rumusDefisit)}
          <p>Dana tambahan terpakai {uang(baris.tambahan)}</p>
        </div>
      </div>
    </div>
  );
}

function OpsiPendanaan({ baris, indeks }: { baris: Tahun; indeks: number }) {
  const ditutup = baris.opsi.filter((opsi) => opsi.defisit === 0).length;
  return (
    <section
      className="pendanaan-opsi space"
      id="opsi-penutup-ukt"
      aria-labelledby="judul-opsi-ukt"
    >
      <div>
        <h3 id="judul-opsi-ukt">Opsi penutup defisit · {baris.tahun}</h3>
        <p className="hint">
          Semua opsi memakai jadwal pembebasan dan cakupan angkatan yang sama.
          Paket aktif memakai efisiensi pilihan Anda. Opsi lain memakai asumsi
          masing-masing.
        </p>
        <p className="pendanaan-status">
          {baris.defisitAwal === 0
            ? "Saldo operasi dasar cukup untuk menutup pembebasan pada tahun ini."
            : ditutup
              ? `${ditutup} dari ${baris.opsi.length} opsi diproyeksikan menutup defisit pada tahun ini.`
              : `Kelima opsi masih menyisakan defisit. Kebutuhan tambahan terkecil ${uang(Math.min(...baris.opsi.map((opsi) => opsi.defisit)))}.`}
        </p>
        {baris.saldoDasar < 0 && (
          <p className="hint">
            Anggaran operasi sudah defisit {uang(-baris.saldoDasar)} sebelum
            pembebasan UKT. Menutup bagian ini memerlukan tambahan penerimaan
            atau efisiensi anggaran operasi.
          </p>
        )}
      </div>
      <div className="pendanaan-daftar">
        {baris.opsi.map((opsi, i) => {
          const tertutup = baris.defisitAwal
            ? ((baris.defisitAwal - opsi.defisit) / baris.defisitAwal) * 100
            : null;
          return (
            <article
              className="pendanaan-opsi-item"
              key={opsi.nama}
              data-aktif={i === indeks}
            >
              <div>
                <h4>
                  {opsi.nama}
                  {i === indeks && <span> · Paket aktif</span>}
                </h4>
                <p>{opsi.arah}</p>
              </div>
              <div className="pendanaan-opsi-angka">
                <div>
                  <span>Dana tambahan</span>
                  <strong>{uang(opsi.tambahan)}</strong>
                </div>
                <div>
                  <span>Defisit tersisa</span>
                  <strong className={opsi.defisit ? "negative" : undefined}>
                    {uang(opsi.defisit)}
                  </strong>
                </div>
              </div>
              {tertutup !== null && (
                <div className="pendanaan-meter">
                  <progress
                    value={tertutup}
                    max={100}
                    aria-label={`Defisit tertutup dengan opsi ${opsi.nama}`}
                  />
                  <span>{persen(tertutup)} tertutup</span>
                </div>
              )}
              <details>
                <summary>Rincian sumber yang dipakai</summary>
                {opsi.kontribusi.length ? (
                  <dl>
                    {opsi.kontribusi.map((k) => (
                      <div key={k.id}>
                        <dt>
                          {NAMA_TUAS_PENDANAAN[k.id]}{" "}
                          <small>· Kepastian {k.kepastian}</small>
                        </dt>
                        <dd>{uang(k.nilai)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>Tidak ada kontribusi yang terpakai pada tahun ini.</p>
                )}
              </details>
            </article>
          );
        })}
      </div>
      <p className="hint">
        Alokasi surplus dasar sudah termasuk dalam saldo sebelum kebijakan. Dana
        tambahan mencakup penghematan dan penerimaan baru yang terpakai,
        termasuk imbal hasil dana abadi bila digunakan.
      </p>
    </section>
  );
}
