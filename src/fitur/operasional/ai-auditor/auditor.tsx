"use client";

import { FileSearch, FileText, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { rupiah } from "@/lib/format";
import { laporanContoh } from "./contoh";
import { namaPos, periksaLaporan } from "./pemeriksaan";

export function AiAuditor() {
  const [pilihan, setPilihan] = useState(laporanContoh[0].id);
  const [diperiksa, setDiperiksa] = useState(false);
  const laporan =
    laporanContoh.find(({ id }) => id === pilihan) ?? laporanContoh[0];
  const hasil = diperiksa ? periksaLaporan(laporan) : null;
  const pdf = `/demo/keuangan/pdf?laporan=${laporan.id}`;
  const temuanTotal = hasil?.temuan.find(({ id }) => id === "rekonsiliasi");
  const prioritasTinggi =
    hasil?.temuan.filter(({ prioritas }) => prioritas === "Tinggi").length ?? 0;

  return (
    <section
      className="panel auditor"
      id="ai-auditor"
      aria-labelledby="judul-ai-auditor"
    >
      <header className="auditor-kepala">
        <span className="auditor-ikon" aria-hidden="true">
          <ShieldCheck size={23} />
        </span>
        <div>
          <h2 id="judul-ai-auditor">AI Auditor</h2>
          <p>Pemeriksaan berbasis aturan atas laporan belanja simulasi.</p>
        </div>
      </header>

      <form
        className="auditor-kontrol"
        onSubmit={(event) => {
          event.preventDefault();
          setDiperiksa(true);
        }}
      >
        <label>
          Laporan contoh
          <select
            value={pilihan}
            onChange={(event) => {
              setPilihan(event.target.value);
              setDiperiksa(false);
            }}
          >
            {laporanContoh.map(({ id, nama }) => (
              <option key={id} value={id}>
                {nama}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn primary">
          <FileSearch size={16} aria-hidden="true" /> Periksa laporan
        </button>
      </form>

      <div className="auditor-pdf">
        <a className="btn" href={pdf} target="_blank" rel="noreferrer">
          <FileText size={16} aria-hidden="true" /> Buka PDF laporan dummy
        </a>
        {hasil && (
          <a
            className="btn"
            href={`${pdf}&versi=koreksi`}
            target="_blank"
            rel="noreferrer"
          >
            <FileText size={16} aria-hidden="true" /> Buka PDF koreksi dan
            sorotan
          </a>
        )}
      </div>

      <div role="status" className="auditor-status">
        {hasil &&
          (hasil.temuan.length
            ? `Pemeriksaan selesai. ${hasil.temuan.length} temuan perlu ditinjau.`
            : "Tidak ditemukan kejanggalan pada aturan yang diperiksa.")}
      </div>
      {hasil && (
        <div className="auditor-hasil">
          <dl className="auditor-metrik">
            <div>
              <dt>Transaksi diperiksa</dt>
              <dd>{laporan.transaksi.length}</dd>
            </div>
            <div>
              <dt>Total buku transaksi</dt>
              <dd>{rupiah(hasil.totalBuku)}</dd>
            </div>
            <div>
              <dt>Temuan prioritas tinggi</dt>
              <dd>{prioritasTinggi}</dd>
            </div>
          </dl>
          {hasil.temuan.length > 0 && (
            <ul className="auditor-temuan" aria-label="Temuan pemeriksaan">
              {hasil.temuan.map((temuan) => (
                <li key={temuan.id}>
                  <details>
                    <summary>
                      <span className="auditor-kode">{temuan.kode}</span>
                      <span>{temuan.judul}</span>
                      <span
                        className="auditor-prioritas"
                        data-tinggi={temuan.prioritas === "Tinggi"}
                      >
                        {temuan.prioritas}
                      </span>
                    </summary>
                    <div className="auditor-bukti">
                      <p>{temuan.bukti}</p>
                      {temuan.selisih !== undefined && (
                        <p>
                          Selisih <strong>{rupiah(temuan.selisih)}</strong>
                        </p>
                      )}
                      <p>
                        Baris laporan{" "}
                        <strong>
                          {temuan.baris.join(", ") || "Seluruh transaksi"}
                        </strong>
                      </p>
                      <p>
                        <strong>Koreksi yang disarankan</strong> ·{" "}
                        {temuan.tindakLanjut}
                      </p>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <details className="auditor-data" key={laporan.id}>
        <summary>Lihat data laporan contoh · {laporan.periode}</summary>
        <p data-sorot={Boolean(temuanTotal)}>
          Total yang tercantum di laporan{" "}
          <strong>{rupiah(laporan.totalDilaporkan)}</strong>
          {temuanTotal && (
            <span className="auditor-kode">{temuanTotal.kode}</span>
          )}
        </p>
        <div className="auditor-pagu">
          <h3>Pagu per pos</h3>
          <dl>
            {Object.entries(laporan.anggaran).map(([pos, pagu]) => (
              <div key={pos}>
                <dt>{namaPos[pos as keyof typeof namaPos]}</dt>
                <dd>{rupiah(pagu)}</dd>
              </div>
            ))}
          </dl>
          <p>
            Realisasi perjalanan dinas tiga bulan sebelumnya ·{" "}
            {laporan.riwayatPerjalanan.map(rupiah).join(" · ")}
          </p>
        </div>
        <div className="tablewrap">
          <table>
            <caption className="sr-only">
              Buku transaksi contoh {laporan.periode}
            </caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Transaksi</th>
                <th scope="col">Dokumen</th>
                <th scope="col">Bukti</th>
                <th scope="col">Nominal</th>
                {hasil && <th scope="col">Catatan</th>}
              </tr>
            </thead>
            <tbody>
              {laporan.transaksi.map((baris) => {
                const catatan = hasil?.temuan.filter((item) =>
                  item.baris.includes(baris.id),
                );
                return (
                  <tr key={baris.id} data-sorot={Boolean(catatan?.length)}>
                    <th scope="row">{baris.id}</th>
                    <td>
                      <strong>{baris.uraian}</strong>
                      <small>{namaPos[baris.pos]}</small>
                    </td>
                    <td>{baris.dokumen || "—"}</td>
                    <td>{baris.adaBukti ? "Terlampir" : "Belum ada"}</td>
                    <td>{rupiah(baris.nilai)}</td>
                    {hasil && (
                      <td>
                        {catatan?.map(({ kode }) => kode).join(", ") || "—"}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
