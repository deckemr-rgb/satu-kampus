import { pendapatanUktTahunan, s1Reguler } from "@/lib/agregat";
import type { BarisMahasiswa, DataBasis } from "@/lib/konektor/tipe";
import {
  asumsiBawaan,
  type HasilTahun,
  hitungSkenario,
  type ModePeluncuran,
  siapkanBasis,
  TEKANAN_SIAP,
  type TuasDipilih,
} from "@/lib/simulator";
import { faktorAkademik } from "@/lib/simulator/celah";
import { hitungSubsidiSilang } from "./operasional";
import { paketAwal } from "./paket";
import {
  NAMA_PAKET_PENDANAAN,
  type PilihanPendanaan,
} from "./pilihan-pendanaan";

const ARAH_PENDANAAN = [
  "Hemat barang, jasa dan perjalanan, serta alokasikan overhead kontrak dan sebagian surplus.",
  "Gunakan overhead kontrak, margin unit usaha, dan penyesuaian tarif nonreguler yang memenuhi syarat.",
  "Gabungkan efisiensi moderat, overhead kontrak dan sebagian surplus operasional.",
  "Galang sumbangan baru dan gunakan imbal hasil dana abadi.",
  "Gabungkan efisiensi, overhead, margin usaha, penyesuaian tarif nonreguler dan sumbangan.",
];

export function ringkasMahasiswaUkt(data: DataBasis, ta: string) {
  const baris = data.mahasiswa.filter((m) => m.tahunAkademik === ta);
  const kelompok = (masuk: (m: BarisMahasiswa) => boolean) => ({
    mahasiswa: baris.filter(masuk).reduce((total, m) => total + m.jumlah, 0),
    ukt: pendapatanUktTahunan(baris, data.tarif, masuk),
  });
  return {
    reguler: kelompok(s1Reguler),
    iup: kelompok((m) => m.jalur === "IUP"),
    lainnya: kelompok((m) => m.jalur !== "IUP" && !s1Reguler(m)),
  };
}

function aturEfisiensi(tuas: TuasDipilih[], hemat: number): TuasDipilih[] {
  const penghematan = {
    kategori: "barangJasa" as const,
    unitId: null,
    persen: hemat / 100,
  };
  if (!tuas.some((t) => t.id === "efisiensi"))
    return [...tuas, { id: "efisiensi", butir: [penghematan], pagu: null }];
  return tuas.map((t) =>
    t.id === "efisiensi"
      ? {
          ...t,
          butir: [
            penghematan,
            ...t.butir.filter(
              (b) => b.kategori !== "barangJasa" || b.unitId !== null,
            ),
          ],
        }
      : t,
  );
}

function ringkasHasil(hasil: HasilTahun) {
  return {
    tambahan:
      hasil.surplusAkhir.nilai -
      hasil.surplusBaseline.nilai +
      hasil.celah.nilai,
    saldo: hasil.surplusAkhir.nilai,
    defisit: Math.max(0, -hasil.surplusAkhir.nilai),
    cadangan: hasil.cadangan.nilai,
    kontribusi: hasil.kontribusi
      .filter((k) => k.nilai.nilai > 0)
      .map((k) => ({
        id: k.tuasId,
        nilai: k.nilai.nilai,
        kepastian: k.kepastian,
      })),
  };
}

export function hitungPendanaan(
  data: DataBasis,
  snapshotIds: string[],
  pilihan: PilihanPendanaan,
) {
  const asumsi = asumsiBawaan(data).nilai;
  const basis = siapkanBasis(data, asumsi.faktorKip);
  const dasar = ringkasMahasiswaUkt(data, basis.tahunAkademik);
  const daftar = paketAwal(asumsi, snapshotIds);
  const rancangan = NAMA_PAKET_PENDANAAN.map((nama) => {
    const paket = daftar.find((p) => p.nama === nama);
    if (!paket) throw new Error(`Rancangan paket ${nama} belum tersedia`);
    return paket;
  });
  const aktif = rancangan[pilihan.indeks];
  const tekanan = pilihan.tekan
    ? TEKANAN_SIAP.find((t) => t.id === "kontrak-20")
    : undefined;
  const hasil = rancangan.map((p, i) =>
    hitungSkenario(
      data,
      {
        ...aktif,
        id: p.id,
        nama: p.nama,
        tuas:
          i === pilihan.indeks ? aturEfisiensi(p.tuas, pilihan.hemat) : p.tuas,
      },
      { tekanan },
    ),
  );

  const perMode = (mode: ModePeluncuran) =>
    hasil[pilihan.indeks].perMode[mode].perTahun.map((h, j) => {
      const fUkt = faktorAkademik(asumsi, h.tahun, basis.tahunDasar);
      const fMhs =
        (1 + asumsi.pertumbuhanMahasiswa) ** (h.tahun - basis.tahunDasar);
      const proyeksi = (b: typeof dasar.iup) => ({
        mahasiswa: Math.round(b.mahasiswa * fMhs),
        ukt: Math.round(b.ukt * fUkt),
      });
      const reguler = proyeksi(dasar.reguler);
      const iup = proyeksi(dasar.iup);
      const lainnya = proyeksi(dasar.lainnya);
      const nonReguler = {
        mahasiswa: iup.mahasiswa + lainnya.mahasiswa,
        ukt: iup.ukt + lainnya.ukt,
      };
      return {
        tahun: h.tahun,
        reguler,
        nonReguler,
        iup,
        total: {
          mahasiswa: reguler.mahasiswa + nonReguler.mahasiswa,
          ukt: reguler.ukt + nonReguler.ukt,
        },
        subsidiSilang: hitungSubsidiSilang(h.celah.nilai, nonReguler.ukt),
        saldoDasar: h.surplusBaseline.nilai,
        celah: h.celah.nilai,
        porsiRp0: h.persenRp0.nilai,
        defisitAwal: Math.max(0, h.celah.nilai - h.surplusBaseline.nilai),
        ...ringkasHasil(h),
        opsi: hasil.map((a, i) => ({
          nama: a.nama,
          arah: ARAH_PENDANAAN[i],
          ...ringkasHasil(a.perMode[mode].perTahun[j]),
        })),
      };
    });

  return {
    pilihan,
    taDasar: basis.tahunAkademik,
    tahunBuku: Math.max(...data.keuangan.map((b) => b.tahun)),
    snapshotIds,
    pertumbuhanMahasiswa: asumsi.pertumbuhanMahasiswa,
    kenaikanTarif: asumsi.kenaikanTarif,
    mode: {
      semuaAngkatan: perMode("semuaAngkatan"),
      angkatanBaru: perMode("angkatanBaru"),
    },
  };
}
