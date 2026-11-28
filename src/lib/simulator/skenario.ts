// hitungSkenario: rangkaian per tahun untuk kedua mode (PROMPT §7.1 langkah 1–8). Fungsi murni.
import type { DataBasis, Sumber } from "@/lib/konektor/tipe";
import { hitungAirTerjun, type MasukanAirTerjun } from "./air-terjun";
import { type Proyeksi, proyeksiBaseline } from "./baseline";
import {
  celahDariBucket,
  faktorAkademik,
  kebijakanDari,
  RUMUS_CELAH,
  siapkanBasis,
} from "./celah";
import { terjejak } from "./jejak";
import {
  type HasilMode,
  type HasilSkenario,
  type HasilTahun,
  type Kepastian,
  type KontribusiTuas,
  MODE,
  type ModePeluncuran,
  SkemaSkenario,
  type Skenario,
  type Tekanan,
  type TuasDipilih,
  type TuasId,
} from "./tipe";

export const KEPASTIAN_TUAS: Record<Exclude<TuasId, "eksternal">, Kepastian> = {
  efisiensi: "sedang",
  overhead: "sedang",
  margin: "rendah",
  tarif: "sedang",
  sumbangan: "rendah",
  surplus: "sedang",
  danaAbadi: "sedang",
};

const RUMUS_TUAS: Record<TuasId, string> = {
  efisiensi:
    "Σ persen penghematan × beban kategori di unit tahun itu, dibatasi pagu",
  overhead:
    "persen overhead tambahan × pendapatan kontrak dan kerja sama tahun itu",
  margin:
    "persen margin tambahan × pendapatan RS & klinik serta entitas anak tahun itu",
  tarif:
    "UKT setahun IUP dan S2/S3 internasional/eksekutif × ((1 + kenaikan) × (1 + elastisitas × kenaikan) − 1)",
  sumbangan: "target × (1 + pertumbuhan)^(tahun − tahun awal horizon)",
  eksternal: "Σ titik rentang porsi UGM per sumber yang dipilih",
  surplus: "porsi × max(0, surplus baseline)",
  danaAbadi: "imbal hasil × saldo dana abadi awal tahun; pokok tidak dipakai",
};

const URUTAN_KEPASTIAN: Kepastian[] = ["rendah", "sedang", "tinggi"];

/** Prioritas tuas: urutan kiriman, dana abadi selalu terakhir. */
export function urutkanTuas(tuas: TuasDipilih[]): TuasDipilih[] {
  return [
    ...tuas.filter((t) => t.id !== "danaAbadi"),
    ...tuas.filter((t) => t.id === "danaAbadi"),
  ];
}

function kapasitasTuas(
  t: Exclude<TuasDipilih, { id: "danaAbadi" }>,
  k: {
    tahun: number;
    proyeksi: Proyeksi;
    skenario: Skenario;
    nonReguler: number;
    pascaReguler: number;
    tahunDasarAkademik: number;
    surplusBaseline: number;
    faktorSumbangan: number;
  },
): { kapasitas: number; kepastian: Kepastian; input: Record<string, number> } {
  const baris = k.proyeksi.perTahun.get(k.tahun);
  if (!baris) throw new Error(`Proyeksi tahun ${k.tahun} tidak ada`);
  const p = baris.pendapatan;
  switch (t.id) {
    case "efisiensi": {
      let jumlah = 0;
      for (const b of t.butir)
        jumlah +=
          b.persen * k.proyeksi.bebanUnit(k.tahun, b.kategori, b.unitId);
      const mentah = Math.round(jumlah);
      return {
        kapasitas: t.pagu == null ? mentah : Math.min(mentah, t.pagu),
        kepastian: KEPASTIAN_TUAS.efisiensi,
        input: { penghematan: mentah, pagu: t.pagu ?? -1 },
      };
    }
    case "overhead": {
      const kontrak = p.kontrak ?? 0;
      return {
        kapasitas: Math.round(t.persen * kontrak),
        kepastian: KEPASTIAN_TUAS.overhead,
        input: { persen: t.persen, pendapatanKontrak: kontrak },
      };
    }
    case "margin": {
      const usaha = (p.rsKlinik ?? 0) + (p.entitasAnak ?? 0);
      return {
        kapasitas: Math.round(t.persen * usaha),
        kepastian: KEPASTIAN_TUAS.margin,
        input: { persen: t.persen, pendapatanUnitUsaha: usaha },
      };
    }
    case "tarif": {
      const f = faktorAkademik(
        k.skenario.asumsi,
        k.tahun,
        k.tahunDasarAkademik,
      );
      const dasar = (k.nonReguler + (t.bukaReguler ? k.pascaReguler : 0)) * f;
      const e = k.skenario.efekLanjutan.elastisitas
        ? k.skenario.asumsi.elastisitasTarif
        : 0;
      const pengali = (1 + t.persen) * (1 + e * t.persen) - 1;
      return {
        kapasitas: Math.max(0, Math.round(dasar * pengali)),
        kepastian: KEPASTIAN_TUAS.tarif,
        input: {
          persen: t.persen,
          uktNonReguler: Math.round(dasar),
          elastisitas: e,
        },
      };
    }
    case "sumbangan": {
      const n = k.tahun - k.skenario.horizon.dari;
      return {
        kapasitas: Math.round(
          t.target * (1 + t.pertumbuhan) ** n * k.faktorSumbangan,
        ),
        kepastian: KEPASTIAN_TUAS.sumbangan,
        input: {
          target: t.target,
          pertumbuhan: t.pertumbuhan,
          tahunKe: n,
          faktorTekanan: k.faktorSumbangan,
        },
      };
    }
    case "eksternal": {
      let jumlah = 0;
      let kepastian: Kepastian = "tinggi";
      for (const b of t.butir) {
        jumlah +=
          b.titik === "rendah"
            ? b.rendah
            : b.titik === "tinggi"
              ? b.tinggi
              : (b.rendah + b.tinggi) / 2;
        if (
          URUTAN_KEPASTIAN.indexOf(b.kepastian) <
          URUTAN_KEPASTIAN.indexOf(kepastian)
        )
          kepastian = b.kepastian;
      }
      return {
        kapasitas: Math.round(jumlah),
        // Satu tuas memakai kepastian terendah di antara sumbernya.
        kepastian: t.butir.length ? kepastian : "rendah",
        input: { jumlahSumber: t.butir.length },
      };
    }
    case "surplus":
      return {
        kapasitas: Math.round(t.porsi * Math.max(0, k.surplusBaseline)),
        kepastian: KEPASTIAN_TUAS.surplus,
        input: { porsi: t.porsi, surplusBaseline: k.surplusBaseline },
      };
  }
}

function peringatanSkenario(s: Skenario): string[] {
  const p: string[] = [];
  if (s.efekLanjutan.mandiri)
    p.push(
      `Efek lanjutan aktif: peminat jalur Mandiri diasumsikan naik ${Math.round(s.asumsi.kenaikanPeminatMandiri * 100)}% untuk angkatan yang masuk setelah bebas UKT.`,
    );
  if (s.efekLanjutan.elastisitas && s.tuas.some((t) => t.id === "tarif"))
    p.push(
      `Efek lanjutan aktif: elastisitas harga ${s.asumsi.elastisitasTarif} mengurangi hasil tuas tarif nonreguler.`,
    );
  else if (s.efekLanjutan.elastisitas)
    p.push(
      "Efek lanjutan elastisitas harga aktif, tetapi tuas tarif tidak dipilih.",
    );
  if (s.tuas.some((t) => t.id === "tarif" && t.bukaReguler))
    p.push(
      "Tarif S2/S3 reguler dibuka dengan peringatan: UKT reguler sudah di bawah BKT, kenaikan menekan akses.",
    );
  return p;
}

export interface OpsiHitung {
  /** Sumber untuk jejak (mis. snapshot yang dipakai). */
  sumber?: Sumber[];
  tekanan?: Pick<
    Tekanan,
    "faktorPendapatan" | "imbalHasilDanaAbadi" | "faktorSumbangan"
  > & {
    marginSurplus?: number;
  };
}

export function hitungSkenario(
  data: DataBasis,
  skenarioMasuk: Skenario,
  opsi: OpsiHitung = {},
): HasilSkenario {
  const skenario = SkemaSkenario.parse(skenarioMasuk);
  const sumber =
    opsi.sumber ??
    skenario.snapshotIds.map((id) => ({
      judul: `Snapshot ${id}`,
      tanggal: "",
    }));
  const tekanan = opsi.tekanan ?? {};
  const imbal =
    tekanan.imbalHasilDanaAbadi ?? skenario.asumsi.imbalHasilDanaAbadi;
  const basis = siapkanBasis(data, skenario.asumsi.faktorKip);
  const proyeksi = proyeksiBaseline(
    data,
    skenario.asumsi,
    skenario.horizon.sampai,
    {
      faktorPendapatan: tekanan.faktorPendapatan,
      marginSurplus: tekanan.marginSurplus,
    },
  );
  const { posisiAwal } = proyeksi;
  if (posisiAwal.tahun >= skenario.horizon.dari)
    throw new Error(
      `Posisi keuangan ${posisiAwal.tahun} tidak sebelum awal horizon ${skenario.horizon.dari}`,
    );
  const tuas = urutkanTuas(skenario.tuas);
  const tuasDanaAbadi = tuas.find((t) => t.id === "danaAbadi");
  const kebijakan = kebijakanDari(skenario);
  const j = (nilai: number, rumus: string, input: Record<string, number>) =>
    terjejak(nilai, rumus, input, sumber);

  // Tahun antara tutup buku dan awal horizon: tanpa kebijakan, hasil dana abadi diinvestasikan ulang.
  let cadanganAwal = posisiAwal.cadangan;
  let danaAwal = posisiAwal.danaAbadi;
  for (let t = posisiAwal.tahun + 1; t < skenario.horizon.dari; t++) {
    const b = proyeksi.perTahun.get(t);
    if (!b) throw new Error(`Tidak ada data atau proyeksi keuangan tahun ${t}`);
    cadanganAwal += b.surplus;
    danaAwal += Math.round(danaAwal * imbal);
  }

  const perMode = {} as Record<ModePeluncuran, HasilMode>;
  for (const mode of MODE) {
    let cadangan = cadanganAwal;
    let dana = danaAwal;
    const perTahun: HasilTahun[] = [];
    for (
      let tahun = skenario.horizon.dari;
      tahun <= skenario.horizon.sampai;
      tahun++
    ) {
      const baris = proyeksi.perTahun.get(tahun);
      if (!baris) throw new Error(`Proyeksi tahun ${tahun} tidak ada`);
      const surplusBaseline = baris.surplus;
      const mentah = celahDariBucket(basis.bucket, kebijakan, mode, tahun);
      const f = faktorAkademik(skenario.asumsi, tahun, basis.tahunDasar);
      const celah = Math.round(mentah.total * f);
      const daftar: MasukanAirTerjun["tuas"] = [];
      const inputTuas = new Map<TuasId, Record<string, number>>();
      for (const t of tuas) {
        if (t.id === "danaAbadi") continue;
        const k = kapasitasTuas(t, {
          tahun,
          proyeksi,
          skenario,
          nonReguler: basis.nonReguler,
          pascaReguler: basis.pascaReguler,
          tahunDasarAkademik: basis.tahunDasar,
          surplusBaseline,
          faktorSumbangan: tekanan.faktorSumbangan ?? 1,
        });
        daftar.push({
          tuasId: t.id,
          kapasitas: k.kapasitas,
          kepastian: k.kepastian,
        });
        inputTuas.set(t.id, k.input);
      }
      const setoran =
        tuasDanaAbadi?.id === "danaAbadi" ? tuasDanaAbadi.setoran : 0;
      const hasil = Math.round(dana * imbal);
      const a = hitungAirTerjun({
        celah,
        surplusBaseline,
        tuas: daftar,
        danaAbadi: {
          saldo: dana,
          setoran,
          imbalHasil: tuasDanaAbadi ? hasil : 0,
        },
        cadanganSebelumnya: cadangan,
      });
      // Tanpa tuas dana abadi, hasil tidak dipakai dan seluruhnya diinvestasikan ulang.
      const danaAkhir = tuasDanaAbadi ? a.danaAbadi : dana + setoran + hasil;
      const kontribusi: KontribusiTuas[] = a.kontribusi.map((k) => ({
        tuasId: k.tuasId,
        kepastian: k.kepastian,
        kapasitas: j(
          k.kapasitas,
          RUMUS_TUAS[k.tuasId],
          inputTuas.get(k.tuasId) ?? {},
        ),
        nilai: j(k.dipakai, "min(sisa celah sebelum tuas, kapasitas)", {
          kapasitas: k.kapasitas,
        }),
        kelebihan: j(
          k.kelebihan,
          "kapasitas − dipakai; tidak menambah surplus",
          {
            kapasitas: k.kapasitas,
            dipakai: k.dipakai,
          },
        ),
      }));
      if (tuasDanaAbadi)
        kontribusi.push({
          tuasId: "danaAbadi",
          kepastian: KEPASTIAN_TUAS.danaAbadi,
          kapasitas: j(hasil, RUMUS_TUAS.danaAbadi, {
            saldoAwal: dana,
            imbalHasil: imbal,
          }),
          nilai: j(
            a.imbalHasilDipakai,
            "min(sisa celah setelah tuas 1–7, imbal hasil)",
            {
              sisa: a.sisaSebelumDanaAbadi,
              imbalHasil: hasil,
            },
          ),
          kelebihan: j(
            hasil - a.imbalHasilDipakai,
            "imbal hasil − dipakai; diinvestasikan ulang",
            {
              imbalHasil: hasil,
              dipakai: a.imbalHasilDipakai,
            },
          ),
        });
      perTahun.push({
        tahun,
        celah: j(celah, RUMUS_CELAH, {
          sebelumPertumbuhan: Math.round(mentah.total),
          faktorPertumbuhan: f,
        }),
        kontribusi,
        sisaCelah: j(
          a.sisaCelah,
          "celah − Σ kontribusi dipakai − imbal hasil dipakai",
          {
            celah,
            sisaSebelumDanaAbadi: a.sisaSebelumDanaAbadi,
            imbalHasilDipakai: a.imbalHasilDipakai,
          },
        ),
        surplusBaseline: j(
          surplusBaseline,
          tekanan.marginSurplus == null
            ? "Σ pendapatan proyeksi − Σ beban proyeksi, tanpa kebijakan"
            : "min(Σ pendapatan − Σ beban, Σ pendapatan × margin surplus tahun acuan) (uji tekanan)",
          {
            pendapatan: baris.totalPendapatan,
            beban: baris.totalBeban,
            ...(tekanan.marginSurplus == null
              ? {}
              : { margin: tekanan.marginSurplus }),
          },
        ),
        surplusAkhir: j(
          a.surplusAkhir,
          "surplus baseline − celah + Σ kontribusi tuas 1–6 dipakai + imbal hasil dipakai",
          {
            surplusBaseline,
            celah,
            kontribusiTambahan: a.tambahan,
            imbalHasilDipakai: a.imbalHasilDipakai,
          },
        ),
        cadangan: j(a.cadangan, "cadangan tahun sebelumnya + surplus akhir", {
          cadanganSebelumnya: cadangan,
          surplusAkhir: a.surplusAkhir,
        }),
        cadanganNegatif: a.cadangan < 0,
        danaAbadi: j(
          danaAkhir,
          "saldo lama + setoran + imbal hasil − imbal hasil dipakai",
          {
            saldoLama: dana,
            setoran,
            imbalHasil: hasil,
            imbalHasilDipakai: a.imbalHasilDipakai,
          },
        ),
        setoranDanaAbadi: setoran,
        imbalHasil: j(hasil, RUMUS_TUAS.danaAbadi, {
          saldoAwal: dana,
          imbalHasil: imbal,
        }),
        imbalHasilDipakai: j(
          a.imbalHasilDipakai,
          "min(sisa celah setelah tuas 1–7, imbal hasil)",
          {
            sisa: a.sisaSebelumDanaAbadi,
            imbalHasil: tuasDanaAbadi ? hasil : 0,
          },
        ),
        persenRp0: j(
          mentah.persenRp0,
          "mahasiswa S1 reguler yang membayar Rp0 (kelompok 1–2 dan kelompok yang bebas) ÷ seluruh S1 reguler",
          { rp0: Math.round(mentah.rp0), total: Math.round(mentah.jumlah) },
        ),
      });
      cadangan = a.cadangan;
      dana = danaAkhir;
    }
    perMode[mode] = {
      mode,
      cadanganAwal: terjejak(
        cadanganAwal,
        `kas + investasi jangka pendek ${posisiAwal.tahun}, ditambah surplus baseline sampai ${skenario.horizon.dari - 1}`,
        { posisiAwal: posisiAwal.cadangan },
        sumber,
        cadanganAwal === posisiAwal.cadangan ? posisiAwal.label : "Simulasi",
      ),
      danaAbadiAwal: terjejak(
        danaAwal,
        `saldo dana abadi ${posisiAwal.tahun}, ditambah imbal hasil yang diinvestasikan ulang sampai ${skenario.horizon.dari - 1}`,
        { posisiAwal: posisiAwal.danaAbadi, imbalHasil: imbal },
        sumber,
        danaAwal === posisiAwal.danaAbadi ? posisiAwal.label : "Simulasi",
      ),
      perTahun,
    };
  }
  return {
    skenarioId: skenario.id,
    nama: skenario.nama,
    snapshotIds: skenario.snapshotIds,
    urutanTuas: tuas.map((t) => t.id),
    perMode,
    peringatan: peringatanSkenario(skenario),
  };
}
