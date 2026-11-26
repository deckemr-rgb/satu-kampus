"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Angka, jejakContoh, Lencana } from "@/komponen/angka";
import { useDetail } from "@/komponen/detail";
import { Ikon } from "@/komponen/ikon";
import { Kepala, useRuang } from "@/komponen/ruang-kerja";
import { miliar, persen, rupiah } from "@/lib/format";
import { bebanNama, celah, laporan, paket, proyeksi } from "./contoh-s0";

function Asumsi() {
  const { tahun, data } = useRuang(),
    buka = useDetail();
  return (
    <button
      type="button"
      className="plain"
      onClick={() =>
        buka({
          judul: "Asumsi simulasi",
          isi: (
            <>
              <Lencana label="Asumsi" />
              <p>
                Basis tahun {tahun} dipertahankan hingga 2031. Celah penuh{" "}
                {rupiah(celah(data))}. Mode angkatan baru menggunakan empat
                kohor sama besar.
              </p>
              <p>
                Efisiensi barang dan jasa, overhead kontrak dan donasi paket
                menutup celah sampai batas kebutuhan. Sisa celah mengurangi
                surplus baseline. Cadangan bergulir dengan surplus atau defisit
                setiap tahun. Pokok dana abadi tetap utuh.
              </p>
            </>
          ),
        })
      }
    >
      Cara angka ini dihitung <Ikon nama="info" />
    </button>
  );
}
export function Simulator() {
  const { tahun, data, hemat, setHemat, indeks, pilihPaket, tekan, setTekan } =
      useRuang(),
    p = paket[indeks];
  const semua = proyeksi(data, p, false, hemat, tekan),
    baru = proyeksi(data, p, true, hemat, tekan);
  return (
    <>
      <Kepala
        judul="Simulator UKT Rp0"
        teks="Bandingkan dampak pembebasan UKT bagi mahasiswa S1 reguler."
      >
        <Link href="/demo/paket" className="btn primary">
          <Ikon nama="scales" />
          Bandingkan paket
        </Link>
      </Kepala>
      <section className="panel">
        <div className="rowhead">
          <h2>Asumsi skenario</h2>
          <Lencana label="Asumsi" />
        </div>
        <div className="controls">
          <label>
            Paket
            <select
              value={indeks}
              onChange={(e) => pilihPaket(Number(e.target.value))}
            >
              {paket.map((p, i) => (
                <option value={i} key={p.nama}>
                  {p.nama}
                </option>
              ))}
            </select>
          </label>
          <label>
            Efisiensi barang &amp; jasa
            <input
              type="range"
              min={0}
              max={15}
              value={hemat}
              onChange={(e) => setHemat(Number(e.target.value))}
            />
            <output>{hemat}%</output>
          </label>
          <label>
            <input
              type="checkbox"
              checked={tekan}
              onChange={(e) => setTekan(e.target.checked)}
            />
            Kontrak turun 20%
          </label>
        </div>
        <Asumsi />
      </section>
      <section className="panel space">
        <div className="rowhead">
          <div>
            <h2>Proyeksi per tahun</h2>
            <p>{p.nama} · dalam miliar rupiah</p>
          </div>
          <Lencana label="Simulasi" />
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th rowSpan={2}>Tahun</th>
                <th colSpan={3}>Semua angkatan</th>
                <th colSpan={3}>Mulai angkatan baru</th>
              </tr>
              <tr>
                {["semua", "baru"].flatMap((mode) =>
                  ["Celah", "Surplus / defisit", "Cadangan"].map((n) => (
                    <th key={mode + n}>{n}</th>
                  )),
                )}
              </tr>
            </thead>
            <tbody>
              {semua.map((v, i) => (
                <tr key={v.tahun}>
                  <td>{v.tahun}</td>
                  {[
                    { h: v, mode: "Semua angkatan" },
                    { h: baru[i], mode: "Angkatan baru" },
                  ].flatMap(({ h, mode }) =>
                    (
                      [
                        [
                          "Celah",
                          h.butuh,
                          "Proporsi pembebasan × celah UKT penuh.",
                        ],
                        [
                          "Surplus / defisit",
                          h.akhir,
                          "Surplus baseline − celah + pendanaan tambahan yang terpakai.",
                        ],
                        [
                          "Cadangan",
                          h.cadangan,
                          "Cadangan sebelumnya + surplus akhir tahun.",
                        ],
                      ] as const
                    ).map(([nama, n, rumus]) => (
                      <td
                        key={mode + String(nama)}
                        className={n < 0 ? "negative" : ""}
                      >
                        <Angka
                          judul={`${nama} ${v.tahun} · ${mode}`}
                          angka={jejakContoh(
                            n,
                            "Simulasi",
                            rumus +
                              " Paket " +
                              p.nama +
                              ", efisiensi " +
                              hemat +
                              "%.",
                            tahun,
                          )}
                          tampilan={(n / 1e9).toLocaleString("id-ID", {
                            maximumFractionDigits: 1,
                          })}
                          labelTerpisah
                        />
                      </td>
                    )),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">
          Nilai negatif menunjukkan defisit atau cadangan yang habis.
        </p>
      </section>
    </>
  );
}
export function Banding() {
  const { data, pilihPaket, tahun } = useRuang();
  return (
    <>
      <Kepala
        judul="Paket kebijakan"
        teks="Bandingkan kebutuhan pendanaan dan tahun defisit pada setiap paket."
      />
      <div className="compare">
        {paket.map((p, i) => (
          <section key={p.nama} className="panel">
            <span className={`smicon ${p.warna}`}>
              <Ikon nama={p.ikon} />
            </span>
            <h2>{p.nama}</h2>
            <p>{p.tuas}</p>
            <div>
              <Lencana label="Simulasi" />
            </div>
            {[false, true].map((baru) => {
              const h = proyeksi(data, p, baru),
                rendah = h.reduce((a, b) => (a.cadangan < b.cadangan ? a : b));
              return (
                <div key={String(baru)}>
                  <h3>{baru ? "Angkatan baru" : "Semua angkatan"}</h3>
                  <p>
                    Pembebasan penuh ·{" "}
                    {h.find((v) => v.porsi === 1)?.tahun ?? "selepas 2031"}
                  </p>
                  <p>
                    Tahun defisit ·{" "}
                    {h
                      .filter((v) => v.akhir < 0)
                      .map((v) => v.tahun)
                      .join(", ") || "tidak ada"}
                  </p>
                  <p>
                    Cadangan terendah ·{" "}
                    <Angka
                      judul={`Cadangan terendah ${p.nama}`}
                      angka={jejakContoh(
                        rendah.cadangan,
                        "Simulasi",
                        "Minimum saldo cadangan selama proyeksi. Terjadi pada " +
                          rendah.tahun +
                          ".",
                        tahun,
                      )}
                      labelTerpisah
                    />{" "}
                    ({rendah.tahun})
                  </p>
                </div>
              );
            })}
            <Link
              className="btn"
              href="/demo/simulator"
              onClick={() => pilihPaket(i)}
            >
              Uji paket <Ikon nama="arrow-right" />
            </Link>
          </section>
        ))}
      </div>
      <Asumsi />
    </>
  );
}
export function Operasional() {
  const { data: d, tahun, hemat, setHemat } = useRuang(),
    router = useRouter(),
    [masukan, setMasukan] = useState(String(hemat));
  return (
    <>
      <Kepala
        judul="Operasional"
        teks="Beban universitas menurut kategori pengeluaran."
      />
      <section className="panel">
        <div className="rowhead">
          <h2>Realisasi belanja</h2>
          <Lencana label="Resmi" />
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Kategori</th>
                <th>Beban tahunan</th>
                <th>Porsi</th>
              </tr>
            </thead>
            <tbody>
              {bebanNama.map((n, i) => (
                <tr key={n}>
                  <td>{n}</td>
                  <td>
                    <Angka
                      judul={n}
                      angka={jejakContoh(
                        d.belanja[i],
                        "Resmi",
                        "Realisasi konsolidasian untuk kategori " +
                          n +
                          ". Halaman PDF 12.",
                        tahun,
                      )}
                      tampilan={rupiah(d.belanja[i])}
                      labelTerpisah
                    />
                  </td>
                  <td>{persen((100 * d.belanja[i]) / d.beban)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Porsi = beban kategori ÷ total beban {miliar(d.beban)}.{" "}
          <a href={laporan} target="_blank" rel="noreferrer">
            Laporan keuangan · halaman PDF 12
          </a>
        </p>
      </section>
      <section className="panel space">
        <h2>Uji efisiensi barang dan jasa</h2>
        <form
          className="controls"
          onSubmit={(e) => {
            e.preventDefault();
            setHemat(Number(masukan));
            router.push("/demo/simulator");
          }}
        >
          <label>
            Asumsi penghematan
            <input
              type="number"
              min="0"
              max="15"
              step="1"
              required
              value={masukan}
              onChange={(e) => setMasukan(e.target.value)}
            />
            %
          </label>
          <Button type="submit" className="btn primary">
            Terapkan ke simulator
          </Button>
        </form>
      </section>
    </>
  );
}
export function Sumber() {
  return (
    <>
      <Kepala
        judul="Sumber data"
        pilihTahun={false}
        teks="Asal angka dan periode yang digunakan dalam dasbor."
      />
      <section className="panel">
        <h2>Jejak sumber</h2>
        <ul className="sourcelist">
          <li>
            <a href={laporan}>Laporan Keuangan Konsolidasian UGM 2024</a> ·
            angka tahun buku 2023 dan 2024.
          </li>
          <li>
            <a href="https://data.ugm.ac.id/">Data UGM</a> · mahasiswa aktif
            tahun akademik 2025/2026.
          </li>
          <li>
            <a href="https://ppds.fkkmk.ugm.ac.id/wp-content/uploads/sites/95/2026/04/UKT-2025.pdf">
              SK Rektor 666/2025
            </a>{" "}
            · tarif program profesi dan pascasarjana.
          </li>
        </ul>
        <p>
          Snapshot desain S0 · 26 November 2026. Pola bulanan dan proyeksi UKT
          menggunakan asumsi contoh lokal.
        </p>
      </section>
    </>
  );
}
