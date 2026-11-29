import { connection } from "next/server";
import { jumlahKeuangan } from "@/lib/agregat";
import { getDb } from "@/lib/db";
import type { BarisKeuangan } from "@/lib/konektor/tipe";
import { rute } from "@/lib/menu";
import { muatKeuangan, muatUnit, snapshotAktif } from "@/lib/snapshot";
import {
  DataKosong,
  type Metrik,
  opsiUnit,
  type Parameter,
  pilihFilter,
  TampilanData,
} from "./tampilan";

const KATEGORI: Record<string, string> = {
  sppUkt: "SPP dan UKT",
  layananPendidikanLain: "Layanan pendidikan lain",
  hibah: "Hibah",
  bpptnbh: "BPPTNBH",
  kontrak: "Kontrak dan kerja sama",
  rsKlinik: "Rumah sakit dan klinik",
  lainnya: "Pendapatan lainnya",
  entitasAnak: "Entitas anak",
  barangJasa: "Barang dan jasa",
  personil: "Personil",
  perjalanan: "Perjalanan",
  pemeliharaan: "Pemeliharaan",
};
const BULAN = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  timeZone: "UTC",
});
const namaBulan = (bulan: number) => BULAN.format(Date.UTC(2000, bulan - 1));

const METRIK = {
  keuangan: [
    {
      nama: "Pendapatan",
      rumus: "Jumlah seluruh pos pendapatan yang tercakup.",
    },
    { nama: "Beban", rumus: "Jumlah seluruh pos beban yang tercakup." },
    { nama: "Surplus / defisit", rumus: "Pendapatan dikurangi beban." },
  ],
  belanja: [
    { nama: "Realisasi", rumus: "Jumlah nominal beban yang tercakup." },
    { nama: "Anggaran", rumus: "Jumlah anggaran beban yang tercakup." },
    { nama: "Sisa anggaran", rumus: "Anggaran dikurangi realisasi." },
    {
      nama: "Serapan",
      rumus: "Realisasi dibagi anggaran, dikalikan 100%.",
      format: "persen",
    },
  ],
  riset: [
    {
      nama: "Kontrak dan kerja sama",
      rumus: "Jumlah pos pendapatan kategori kontrak.",
    },
    { nama: "Hibah", rumus: "Jumlah pos pendapatan kategori hibah." },
    {
      nama: "Total dua pos",
      rumus: "Pendapatan kontrak dan kerja sama ditambah pendapatan hibah.",
    },
  ],
} satisfies Record<string, Metrik[]>;

type Modul = keyof typeof METRIK;

function ukur(baris: BarisKeuangan[], modul: Modul) {
  if (modul === "riset") {
    const kontrak = jumlahKeuangan(baris, { kategori: "kontrak" });
    const hibah = jumlahKeuangan(baris, { kategori: "hibah" });
    return [kontrak, hibah, kontrak + hibah];
  }
  const beban = jumlahKeuangan(baris, { jenis: "beban" });
  if (modul === "belanja") {
    if (baris.some((b) => b.anggaran === null))
      return [beban, null, null, null];
    const anggaran = baris.reduce((total, b) => total + (b.anggaran ?? 0), 0);
    return [
      beban,
      anggaran,
      anggaran - beban,
      anggaran > 0 ? (100 * beban) / anggaran : null,
    ];
  }
  const pendapatan = jumlahKeuangan(baris, { jenis: "pendapatan" });
  return [pendapatan, beban, pendapatan - beban];
}

export async function DataKeuangan({
  modul,
  searchParams,
}: {
  modul: Modul;
  searchParams: Parameter;
}) {
  await connection();
  const q = await searchParams;
  const db = getDb();
  const snapshot = snapshotAktif(db, "keuangan");
  if (!snapshot) return <DataKosong adaSnapshot={false} />;

  const { keuangan } = muatKeuangan(db, snapshot.id);
  const tersedia = keuangan.filter((b) => {
    if (modul === "belanja") return b.jenis === "beban";
    if (modul === "riset")
      return (
        b.jenis === "pendapatan" && ["hibah", "kontrak"].includes(b.kategori)
      );
    return true;
  });
  if (!tersedia.length) return <DataKosong adaSnapshot />;

  const akademik = snapshotAktif(db, "akademik");
  const namaUnit = new Map(
    akademik ? muatUnit(db, akademik.id).map(({ id, nama }) => [id, nama]) : [],
  );
  const tahunOpsi = [...new Set(tersedia.map((b) => b.tahun))]
    .sort((a, b) => b - a)
    .map((tahun) => ({ nilai: String(tahun), nama: String(tahun) }));
  const tahun = pilihFilter("Tahun buku", tahunOpsi, q.tahun);
  const bulan = pilihFilter(
    "Bulan",
    [
      { nilai: "", nama: "Semua bulan" },
      ...Array.from({ length: 12 }, (_, i) => ({
        nilai: String(i + 1),
        nama: namaBulan(i + 1),
      })),
    ],
    q.bulan,
  );
  const unit = pilihFilter(
    "Unit",
    [
      { nilai: "", nama: "Semua unit" },
      ...opsiUnit(
        tersedia.map((b) => b.unitId),
        namaUnit,
      ),
    ],
    q.unit,
  );
  const kelompokUnit = { nilai: "unit", nama: "Unit" };
  const kelompokBulan = { nilai: "bulan", nama: "Bulan" };
  const kelompok = pilihFilter(
    "Kelompokkan menurut",
    modul === "belanja"
      ? [
          { nilai: "kategori", nama: "Kategori belanja" },
          kelompokUnit,
          kelompokBulan,
        ]
      : [
          kelompokUnit,
          kelompokBulan,
          ...(modul === "keuangan"
            ? [{ nilai: "kategori", nama: "Kategori" }]
            : []),
        ],
    q.kelompok,
  );
  const dipilih = tersedia.filter(
    (b) =>
      b.tahun === Number(tahun.nilai) &&
      (!bulan.nilai || b.bulan === Number(bulan.nilai)) &&
      (!unit.nilai || b.unitId === unit.nilai),
  );
  const perKelompok = Map.groupBy(dipilih, (b) => {
    if (kelompok.nilai === "kategori") return b.kategori;
    if (kelompok.nilai === "bulan") return String(b.bulan);
    return b.unitId;
  });
  const baris = Array.from(perKelompok, ([id, isi]) => ({
    id,
    nama:
      kelompok.nilai === "bulan"
        ? namaBulan(Number(id))
        : kelompok.nilai === "kategori"
          ? (KATEGORI[id] ?? id)
          : (namaUnit.get(id) ?? id),
    nilai: ukur(isi, modul),
  })).sort((a, b) =>
    kelompok.nilai === "bulan"
      ? Number(a.id) - Number(b.id)
      : a.nama.localeCompare(b.nama, "id"),
  );
  const judul = {
    keuangan: "Pendapatan dan beban",
    belanja: "Realisasi terhadap anggaran",
    riset: "Pendapatan kontrak dan hibah",
  };
  return (
    <TampilanData
      href={rute[modul]}
      filter={{ tahun, bulan, unit, kelompok }}
      snapshot={snapshot}
      cakupan={`${bulan.opsi.find((o) => o.nilai === bulan.nilai)?.nama} · ${tahun.nilai} · ${unit.opsi.find((o) => o.nilai === unit.nilai)?.nama}`}
      judulTabel={judul[modul]}
      namaBaris={
        kelompok.opsi.find((o) => o.nilai === kelompok.nilai)?.nama ??
        "Kelompok"
      }
      metrik={METRIK[modul]}
      total={ukur(dipilih, modul)}
      baris={baris}
      catatan={
        modul === "belanja"
          ? "Anggaran dan sisa ditampilkan jika seluruh baris dalam cakupan memiliki anggaran. Serapan memerlukan anggaran positif."
          : modul === "riset"
            ? "Cakupan meliputi seluruh kontrak, kerja sama, dan hibah yang tercatat pada snapshot keuangan."
            : undefined
      }
    />
  );
}
