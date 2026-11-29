import { mahasiswaAktifDesember2025 as data } from "@/data/resmi";
import { Angka, type JejakAngka, Lencana } from "@/komponen/angka";

const bilangan = new Intl.NumberFormat("id-ID");

function angkaResmi(nilai: number, rumus: string): JejakAngka {
  return {
    nilai,
    rumus,
    label: "Resmi",
    sumber: data.sumber,
    snapshot: `Cakupan universitas · ${data.periode}`,
  };
}

export function MahasiswaResmi() {
  const total = bilangan.format(data.nilai);
  return (
    <section className="panel" aria-labelledby="judul-mahasiswa-resmi">
      <div className="rowhead">
        <div>
          <h2 id="judul-mahasiswa-resmi">Mahasiswa aktif UGM</h2>
          <p>Seluruh universitas · {data.periode}</p>
        </div>
        <Lencana label="Resmi" />
      </div>
      <div className="ringkasan-data">
        <Angka
          judul="Total mahasiswa aktif UGM"
          angka={angkaResmi(
            data.nilai,
            "Total yang diterbitkan UGM sama dengan penjumlahan delapan kelompok pada Gambar 7.",
          )}
          tampilan={`${total} mahasiswa`}
          tampilanDetail={`${total} mahasiswa`}
          className="metrik-data"
          labelTerpisah
        >
          <span>Total mahasiswa aktif</span>
          <strong>{total}</strong>
        </Angka>
      </div>
      <div className="tablewrap tabel-data">
        <table>
          <thead>
            <tr>
              <th scope="col">Jenjang pendidikan</th>
              <th scope="col">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {data.perJenjang.map(({ jenjang, jumlah }) => (
              <tr key={jenjang}>
                <th scope="row">{jenjang}</th>
                <td>
                  <Angka
                    judul={`Mahasiswa aktif ${jenjang}`}
                    angka={angkaResmi(
                      jumlah,
                      `Jumlah mahasiswa aktif pada kategori ${jenjang} di Gambar 7.`,
                    )}
                    tampilan={bilangan.format(jumlah)}
                    tampilanDetail={`${bilangan.format(jumlah)} mahasiswa`}
                    className="angka-tabel"
                    labelTerpisah
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        Laporan ini merinci jumlah per jenjang. Rincian per prodi, jalur masuk,
        dan penerima KIP tersedia di tampilan snapshot sesuai data yang dimuat.
      </p>
      <a
        href={data.sumber.url}
        target="_blank"
        rel="noreferrer"
        className="plain"
      >
        Buka Laporan Kinerja UGM 2025
      </a>
    </section>
  );
}
