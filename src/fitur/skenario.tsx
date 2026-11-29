"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Angka, jejakContoh, Lencana } from "@/komponen/angka";
import { useDetail } from "@/komponen/detail";
import { Ikon } from "@/komponen/ikon";
import { Kepala, PilihanTahunBuku, useRuang } from "@/komponen/ruang-kerja";
import { miliar, persen, rupiah } from "@/lib/format";
import { modul, rute } from "@/lib/menu";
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
          judul: "Asumsi perencanaan",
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
export function PerencanaanUKT({ children }: { children: ReactNode }) {
  const { tahun, data, hemat, setHemat, indeks, pilihPaket, tekan, setTekan } =
      useRuang(),
    p = paket[indeks];
  const semua = proyeksi(data, p, false, hemat, tekan),
    baru = proyeksi(data, p, true, hemat, tekan);
  return (
    <>
      <Kepala
        judul={modul.ukt.nama}
        teks="Bandingkan dampak pembebasan UKT bagi mahasiswa S1 reguler."
        pilihTahun={false}
      >
        <a href="#asumsi-ukt" className="btn">
          Asumsi skenario
        </a>
        <Link href={rute.paket} className="btn primary">
          <Ikon nama="scales" />
          Bandingkan paket
        </Link>
      </Kepala>
      {children}
      <section className="panel space" id="asumsi-ukt">
        <div className="rowhead">
          <h2>Asumsi skenario</h2>
          <div className="actions">
            <PilihanTahunBuku />
            <Lencana label="Asumsi" />
          </div>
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
      <section className="panel space" aria-labelledby="judul-proyeksi-ukt">
        <div className="rowhead">
          <div>
            <h2 id="judul-proyeksi-ukt">Proyeksi per tahun</h2>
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
            <Link className="btn" href={rute.ukt} onClick={() => pilihPaket(i)}>
              Uji paket <Ikon nama="arrow-right" />
            </Link>
          </section>
        ))}
      </div>
      <Asumsi />
    </>
  );
}
export function ReferensiBelanja() {
  const { data: d, tahun } = useRuang();
  return (
    <details className="panel space">
      <summary>Referensi belanja konsolidasian resmi</summary>
      <div className="space">
        <KepalaBelanja />
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Kategori</th>
                <th scope="col">Beban tahunan</th>
                <th scope="col">Porsi</th>
              </tr>
            </thead>
            <tbody>
              {bebanNama.map((n, i) => (
                <tr key={n}>
                  <th scope="row">{n}</th>
                  <td>
                    <Angka
                      judul={n}
                      angka={jejakContoh(
                        d.belanja[i],
                        "Resmi",
                        `Realisasi konsolidasian kategori ${n}. Halaman PDF 12.`,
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
        <p className="hint">
          Porsi = beban kategori ÷ total beban {miliar(d.beban)}.{" "}
          <a href={laporan} target="_blank" rel="noreferrer">
            Laporan keuangan · halaman PDF 12
          </a>
        </p>
      </div>
    </details>
  );
}

function KepalaBelanja() {
  const { tahun, setTahun } = useRuang();
  return (
    <div className="rowhead controls">
      <label>
        Tahun laporan resmi
        <select
          value={tahun}
          onChange={(e) => setTahun(e.target.value === "2023" ? 2023 : 2024)}
        >
          <option value={2024}>2024</option>
          <option value={2023}>2023</option>
        </select>
      </label>
      <Lencana label="Resmi" />
    </div>
  );
}

export function EfisiensiBelanja() {
  const { hemat, setHemat } = useRuang(),
    router = useRouter(),
    [masukan, setMasukan] = useState(String(hemat));
  return (
    <section className="panel space">
      <h2>Uji efisiensi barang dan jasa</h2>
      <form
        className="controls"
        onSubmit={(e) => {
          e.preventDefault();
          setHemat(Number(masukan));
          router.push(rute.ukt);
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
          Terapkan ke perencanaan UKT
        </Button>
      </form>
    </section>
  );
}
