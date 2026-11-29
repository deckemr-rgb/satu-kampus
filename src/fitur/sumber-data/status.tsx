// Status konektor dan snapshot (server component). Dibaca saat permintaan, bukan saat build.
import { connection } from "next/server";
import {
  beban2024,
  mahasiswaAktif2025,
  pendapatan2024,
  SUMBER,
} from "@/data/resmi";
import { Angka, type JejakAngka, Lencana } from "@/komponen/angka";
import { jumlahKeuangan, pendapatanUktTahunan } from "@/lib/agregat";
import { getDb } from "@/lib/db";
import { jenisKonektor, namaVariabel } from "@/lib/konektor/pilihan";
import { DOMAIN, type Domain, type Label } from "@/lib/konektor/tipe";
import { daftarSnapshot, muatDataBasis } from "@/lib/snapshot";

const NAMA_DOMAIN: Record<Domain, string> = {
  akademik: "Akademik",
  keuangan: "Keuangan",
};
const NAMA_KONEKTOR = {
  dummy: "Dummy",
  csv: "Impor CSV",
  rest: "REST",
  sql: "SQL baca-saja",
} as const;
const waktu = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});
const bilangan = new Intl.NumberFormat("id-ID");

function jejak(
  nilai: number,
  label: Label,
  rumus: string,
  snapshot: string,
  sumber: JejakAngka["sumber"],
): JejakAngka {
  return { nilai, label, rumus, snapshot, sumber };
}

export async function StatusSumberData() {
  await connection();
  let snap: ReturnType<typeof daftarSnapshot>;
  let basis: ReturnType<typeof muatDataBasis>;
  try {
    const db = getDb();
    snap = daftarSnapshot(db);
    basis = muatDataBasis(db);
  } catch (e) {
    return (
      <section className="panel">
        <h2>Database belum siap</h2>
        <p>{e instanceof Error ? e.message : String(e)}</p>
      </section>
    );
  }

  return (
    <>
      <section className="panel" aria-labelledby="judul-konektor">
        <h2 id="judul-konektor">Konektor dan snapshot aktif</h2>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Domain</th>
                <th scope="col">Konektor terpilih</th>
                <th scope="col">Snapshot aktif</th>
                <th scope="col">Konektor snapshot</th>
                <th scope="col">Waktu tarik (WIB)</th>
                <th scope="col">Baris</th>
                <th scope="col">Label</th>
              </tr>
            </thead>
            <tbody>
              {DOMAIN.map((d) => {
                const aktif = snap.find((s) => s.domain === d && s.aktif);
                let pilih: string;
                try {
                  pilih = NAMA_KONEKTOR[jenisKonektor(d)];
                } catch {
                  pilih = "Tidak valid";
                }
                return (
                  <tr key={d}>
                    <th scope="row">{NAMA_DOMAIN[d]}</th>
                    <td>
                      {pilih} <span className="hint">({namaVariabel(d)})</span>
                    </td>
                    <td>{aktif ? <code>{aktif.id}</code> : "Belum ada"}</td>
                    <td>
                      {aktif
                        ? NAMA_KONEKTOR[
                            aktif.konektor as keyof typeof NAMA_KONEKTOR
                          ]
                        : "–"}
                    </td>
                    <td>
                      {aktif ? waktu.format(new Date(aktif.waktuTarik)) : "–"}
                    </td>
                    <td>{aktif ? bilangan.format(aktif.jumlahBaris) : "–"}</td>
                    <td>{aktif ? <Lencana label={aktif.label} /> : "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!basis && (
          <p>
            Belum ada snapshot untuk kedua domain. Jalankan{" "}
            <code>npm run db:seed</code> untuk data dummy, atau{" "}
            <code>npm run data:tarik</code> setelah memilih konektor.
          </p>
        )}
        <p className="hint">
          Snapshot menyimpan isi tarikan apa adanya beserta hash SHA-256.
          Tarikan dengan isi yang sama tidak membuat snapshot baru. Konfigurasi
          rahasia konektor tidak ditampilkan di sini.
        </p>
      </section>

      {basis && <Kalibrasi basis={basis} />}

      <section className="panel space" aria-labelledby="judul-riwayat">
        <h2 id="judul-riwayat">Riwayat snapshot</h2>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Snapshot</th>
                <th scope="col">Domain</th>
                <th scope="col">Konektor</th>
                <th scope="col">Waktu tarik (WIB)</th>
                <th scope="col">Hash isi</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {snap.map((s) => (
                <tr key={s.id}>
                  <td>
                    <code>{s.id}</code>
                  </td>
                  <td>{NAMA_DOMAIN[s.domain]}</td>
                  <td>
                    {NAMA_KONEKTOR[s.konektor as keyof typeof NAMA_KONEKTOR] ??
                      s.konektor}
                  </td>
                  <td>{waktu.format(new Date(s.waktuTarik))}</td>
                  <td>
                    <code title={s.hashIsi}>{s.hashIsi.slice(0, 16)}…</code>
                  </td>
                  <td>{s.aktif ? "Aktif" : "Arsip"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Kalibrasi({
  basis,
}: {
  basis: NonNullable<ReturnType<typeof muatDataBasis>>;
}) {
  const { data, snapshotIds } = basis;
  const [snapA, snapK] = snapshotIds;
  const ta24 = "2024/2025";
  const mhs = (ta: string) =>
    data.mahasiswa.filter((m) => m.tahunAkademik === ta);
  const trf = data.tarif.filter((t) => t.tahunAkademik === ta24);
  const ukt = pendapatanUktTahunan(mhs(ta24), trf);
  const aktif = mhs("2025/2026").reduce((a, m) => a + m.jumlah, 0);
  const pend = jumlahKeuangan(data.keuangan, {
    tahun: 2024,
    jenis: "pendapatan",
  });
  const beban = jumlahKeuangan(data.keuangan, { tahun: 2024, jenis: "beban" });
  const lk = {
    judul: SUMBER.laporanKeuangan2024.judul,
    url: SUMBER.laporanKeuangan2024.url,
  };
  const baris: {
    nama: string;
    snap: JejakAngka;
    resmi: JejakAngka;
    tampil?: [string, string];
  }[] = [
    {
      nama: "SPP+UKT 2024 dari mahasiswa × tarif",
      snap: jejak(
        ukt,
        "Simulasi",
        "Σ ((jumlah − KIP) × UKT + KIP × UKT KIP) × 2 semester, TA 2024/2025",
        snapA,
        {
          judul: "Snapshot akademik aktif",
        },
      ),
      resmi: jejak(
        pendapatan2024.nilai.sppUkt,
        "Resmi",
        "Pendapatan SPP dan UKT 2024",
        "–",
        lk,
      ),
    },
    {
      nama: "Pendapatan 2024, agregasi bulanan",
      snap: jejak(
        pend,
        "Simulasi",
        "Σ pendapatan bulanan seluruh unit 2024",
        snapK,
        { judul: "Snapshot keuangan aktif" },
      ),
      resmi: jejak(
        pendapatan2024.nilai.total,
        "Resmi",
        "Pendapatan tanpa pembatasan 2024",
        "–",
        lk,
      ),
    },
    {
      nama: "Beban 2024, agregasi bulanan",
      snap: jejak(
        beban,
        "Simulasi",
        "Σ beban bulanan seluruh unit 2024",
        snapK,
        { judul: "Snapshot keuangan aktif" },
      ),
      resmi: jejak(
        beban2024.nilai.total,
        "Resmi",
        "Beban tanpa pembatasan 2024",
        "–",
        lk,
      ),
    },
    {
      nama: "Mahasiswa aktif TA 2025/2026",
      snap: jejak(
        aktif,
        "Simulasi",
        "Σ jumlah mahasiswa agregat TA 2025/2026",
        snapA,
        { judul: "Snapshot akademik aktif" },
      ),
      resmi: jejak(
        mahasiswaAktif2025.nilai,
        "Resmi",
        "Dibulatkan di sumber",
        "–",
        {
          judul: SUMBER.dataUgm.judul,
          url: SUMBER.dataUgm.url,
        },
      ),
      tampil: [`${bilangan.format(aktif)} orang`, mahasiswaAktif2025.tampilan],
    },
  ];
  return (
    <section className="panel space" aria-labelledby="judul-kalibrasi">
      <h2 id="judul-kalibrasi">
        Kalibrasi snapshot aktif terhadap angka resmi
      </h2>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Pos</th>
              <th scope="col">Snapshot</th>
              <th scope="col">Angka resmi</th>
              <th scope="col">Selisih</th>
            </tr>
          </thead>
          <tbody>
            {baris.map((b) => {
              const selisih = (b.snap.nilai - b.resmi.nilai) / b.resmi.nilai;
              return (
                <tr key={b.nama}>
                  <th scope="row">{b.nama}</th>
                  <td>
                    <Angka
                      judul={b.nama}
                      angka={b.snap}
                      tampilan={b.tampil?.[0]}
                      tampilanDetail={b.tampil?.[0]}
                      className="plain"
                    />
                  </td>
                  <td>
                    <Angka
                      judul={`${b.nama} (resmi)`}
                      angka={b.resmi}
                      tampilan={b.tampil?.[1]}
                      tampilanDetail={b.tampil?.[1]}
                      className="plain"
                    />
                  </td>
                  <td>{`${selisih >= 0 ? "+" : ""}${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(selisih * 100)}%`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="hint">
        Data dummy dikalibrasi: SPP+UKT ±3%, pendapatan dan beban per kategori
        ±1%. Angka Simulasi bukan data resmi UGM.
      </p>
    </section>
  );
}
