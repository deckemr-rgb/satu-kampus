// Celah UKT Rp0 S1 reguler (PROMPT §7.1 Basis; SPEC.md langkah 2 dan 6). Fungsi murni.
import { kunciTarif, s1Reguler } from "@/lib/agregat";
import type { DataBasis } from "@/lib/konektor/tipe";
import { bulatkanBagian, terjejak } from "./jejak";
import type {
  Asumsi,
  KelompokBebas,
  ModePeluncuran,
  RincianCelah,
  Skenario,
} from "./tipe";

/** Agregat satu prodi × kelompok × tingkat (0 = angkatan baru) × Mandiri, per tahun (dua semester). */
export interface BucketCelah {
  prodiId: string;
  unitId: string;
  kelompok: 1 | 2 | 3 | 4 | 5 | 6;
  tingkat: number;
  mandiri: boolean;
  jumlah: number;
  /** 2 × (jumlah − KIP) × UKT. */
  umum: number;
  /** 2 × KIP × UKT yang dibayar pemerintah. */
  kip: number;
  /** IPI sekali bayar; hanya angkatan baru Mandiri. */
  ipi: number;
}

export interface BasisAkademik {
  tahunAkademik: string;
  /** Tahun awal tahun akademik dasar; tahun t setara TA t/t+1. */
  tahunDasar: number;
  bucket: BucketCelah[];
  /** UKT setahun IUP S1 dan S2/S3 Internasional/Eksekutif (basis tuas tarif). */
  nonReguler: number;
  /** UKT setahun S2/S3 Reguler (hanya bila dibuka dengan peringatan). */
  pascaReguler: number;
}

const tembolok = new WeakMap<DataBasis, Map<number, BasisAkademik>>();

export function siapkanBasis(data: DataBasis, faktorKip = 1): BasisAkademik {
  let peta = tembolok.get(data);
  if (!peta) {
    peta = new Map();
    tembolok.set(data, peta);
  }
  const ada = peta.get(faktorKip);
  if (ada) return ada;
  const basis = bangunBasis(data, faktorKip);
  peta.set(faktorKip, basis);
  return basis;
}

function bangunBasis(data: DataBasis, faktorKip: number): BasisAkademik {
  const daftarTa = [
    ...new Set(data.mahasiswa.map((m) => m.tahunAkademik)),
  ].sort();
  const tahunAkademik = daftarTa.at(-1);
  if (!tahunAkademik) throw new Error("Data mahasiswa kosong");
  const tahunDasar = Number(tahunAkademik.slice(0, 4));
  const tarif = new Map(
    data.tarif
      .filter((t) => t.tahunAkademik === tahunAkademik)
      .map((t) => [kunciTarif(t), t]),
  );
  const peta = new Map<string, BucketCelah>();
  let nonReguler = 0;
  let pascaReguler = 0;
  for (const m of data.mahasiswa) {
    if (m.tahunAkademik !== tahunAkademik) continue;
    const t = tarif.get(kunciTarif(m));
    if (!t) throw new Error(`Tarif tidak ditemukan: ${kunciTarif(m)}`);
    const kip = Math.min(m.jumlah, Math.round(m.jumlahKip * faktorKip));
    const setahun =
      2 *
      ((m.jumlah - kip) * t.uktPerSemester + kip * (t.uktKipPerSemester ?? 0));
    const pasca = m.jenjang === "S2" || m.jenjang === "S3";
    if (
      (m.jenjang === "S1" && m.jalur === "IUP") ||
      (pasca && (m.jalur === "Internasional" || m.jalur === "Eksekutif"))
    )
      nonReguler += setahun;
    if (pasca && m.jalur === "Reguler") pascaReguler += setahun;
    if (!s1Reguler(m)) continue;
    if (m.kelompokUkt == null)
      throw new Error(`Baris S1 reguler tanpa kelompok UKT: ${m.prodiId}`);
    const tingkat = tahunDasar - m.angkatan;
    if (tingkat < 0)
      throw new Error(`Angkatan ${m.angkatan} setelah TA ${tahunAkademik}`);
    const mandiri = m.jalur === "Mandiri";
    const kunci = `${m.prodiId}|${m.kelompokUkt}|${tingkat}|${mandiri}`;
    const b = peta.get(kunci) ?? {
      prodiId: m.prodiId,
      unitId: m.unitId,
      kelompok: m.kelompokUkt,
      tingkat,
      mandiri,
      jumlah: 0,
      umum: 0,
      kip: 0,
      ipi: 0,
    };
    b.jumlah += m.jumlah;
    b.umum += 2 * (m.jumlah - kip) * t.uktPerSemester;
    b.kip += 2 * kip * (t.uktKipPerSemester ?? 0);
    if (mandiri && tingkat === 0) b.ipi += (m.jumlah - kip) * t.ipi;
    peta.set(kunci, b);
  }
  const bucket = [...peta.values()].sort((a, b) =>
    a.prodiId === b.prodiId
      ? a.kelompok - b.kelompok ||
        a.tingkat - b.tingkat ||
        Number(a.mandiri) - Number(b.mandiri)
      : a.prodiId < b.prodiId
        ? -1
        : 1,
  );
  return { tahunAkademik, tahunDasar, bucket, nonReguler, pascaReguler };
}

export interface KebijakanCelah {
  tahunMulai: Record<KelompokBebas, number>;
  hapusIpi: boolean;
  kipDihentikan: boolean;
  /** Efek lanjutan Mandiri; null bila nonaktif. */
  kenaikanMandiri: number | null;
}

export interface CelahMentah {
  total: number;
  ukt: number;
  kip: number;
  ipi: number;
  jumlah: number;
  rp0: number;
  persenRp0: number;
  perKelompok: number[];
  perProdi: Map<string, { unitId: string; nilai: number }>;
}

/**
 * Celah setahun sebelum pertumbuhan dan pembulatan.
 * Kelompok 1–2 sudah Rp0 secara pribadi; bayaran KIP-nya masuk celah sejak langkah pertama.
 * Mode semua angkatan: bebas bila tahun ≥ tahun mulai kelompok.
 * Mode angkatan baru: bebas bila angkatan (tahun − tingkat) ≥ tahun mulai kelompok.
 */
export function celahDariBucket(
  bucket: BucketCelah[],
  k: KebijakanCelah,
  mode: ModePeluncuran,
  tahun: number,
  rinci = false,
): CelahMentah {
  const awal = Math.min(
    k.tahunMulai[3],
    k.tahunMulai[4],
    k.tahunMulai[5],
    k.tahunMulai[6],
  );
  const r: CelahMentah = {
    total: 0,
    ukt: 0,
    kip: 0,
    ipi: 0,
    jumlah: 0,
    rp0: 0,
    persenRp0: 0,
    perKelompok: [0, 0, 0, 0, 0, 0, 0],
    perProdi: new Map(),
  };
  for (const b of bucket) {
    const mulai =
      b.kelompok <= 2 ? awal : k.tahunMulai[b.kelompok as KelompokBebas];
    const angkatan = tahun - b.tingkat;
    const faktor =
      b.mandiri && k.kenaikanMandiri != null && angkatan >= mulai
        ? 1 + k.kenaikanMandiri
        : 1;
    const jumlah = b.jumlah * faktor;
    r.jumlah += jumlah;
    const bebas = mode === "semuaAngkatan" ? tahun >= mulai : angkatan >= mulai;
    if (b.kelompok <= 2 || bebas) r.rp0 += jumlah;
    if (!bebas) continue;
    const ukt = b.umum * faktor;
    const kip = k.kipDihentikan ? b.kip * faktor : 0;
    const ipi = k.hapusIpi ? b.ipi * faktor : 0;
    const nilai = ukt + kip + ipi;
    if (nilai === 0) continue;
    r.ukt += ukt;
    r.kip += kip;
    r.ipi += ipi;
    r.total += nilai;
    r.perKelompok[b.kelompok] += nilai;
    if (rinci) {
      const p = r.perProdi.get(b.prodiId) ?? { unitId: b.unitId, nilai: 0 };
      p.nilai += nilai;
      r.perProdi.set(b.prodiId, p);
    }
  }
  r.persenRp0 = r.jumlah === 0 ? 0 : r.rp0 / r.jumlah;
  return r;
}

export const kebijakanDari = (s: Skenario): KebijakanCelah => ({
  tahunMulai: s.tahunMulai,
  hapusIpi: s.hapusIpi,
  kipDihentikan: s.kipDihentikan,
  kenaikanMandiri: s.efekLanjutan.mandiri
    ? s.asumsi.kenaikanPeminatMandiri
    : null,
});

/** Pengali pertumbuhan mahasiswa × tarif dari TA dasar ke tahun t. */
export const faktorAkademik = (a: Asumsi, tahun: number, tahunDasar: number) =>
  ((1 + a.pertumbuhanMahasiswa) * (1 + a.kenaikanTarif)) **
  (tahun - tahunDasar);

export const RUMUS_CELAH =
  "Σ kelompok yang bebas: 2 × ((jumlah − KIP) × UKT + KIP × UKT KIP) + IPI Mandiri baru bila dihapus, × pertumbuhan mahasiswa dan tarif";

/** Rincian celah satu tahun untuk satu mode, sampai prodi. */
export function hitungCelah(
  data: DataBasis,
  skenario: Skenario,
  mode: ModePeluncuran,
  tahun: number,
): RincianCelah {
  const basis = siapkanBasis(data, skenario.asumsi.faktorKip);
  const m = celahDariBucket(
    basis.bucket,
    kebijakanDari(skenario),
    mode,
    tahun,
    true,
  );
  const f = faktorAkademik(skenario.asumsi, tahun, basis.tahunDasar);
  const total = Math.round(m.total * f);
  const fm =
    (1 + skenario.asumsi.pertumbuhanMahasiswa) ** (tahun - basis.tahunDasar);
  const [ukt, kip, ipi] = bulatkanBagian(
    [m.ukt * f, m.kip * f, m.ipi * f],
    total,
  );
  const prodi = [...m.perProdi.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
  const nilaiProdi = bulatkanBagian(
    prodi.map(([, p]) => p.nilai * f),
    total,
  );
  const perProdi = prodi.map(([prodiId, p], i) => ({
    prodiId,
    unitId: p.unitId,
    nilai: nilaiProdi[i],
  }));
  const perUnitPeta = new Map<string, number>();
  for (const p of perProdi)
    perUnitPeta.set(p.unitId, (perUnitPeta.get(p.unitId) ?? 0) + p.nilai);
  const kelompok = bulatkanBagian(
    m.perKelompok.slice(1).map((v) => v * f),
    total,
  );
  return {
    tahun,
    mode,
    total: terjejak(total, RUMUS_CELAH, {
      ukt,
      kip,
      ipi,
      faktorPertumbuhan: f,
      tahunAkademikDasar: basis.tahunDasar,
    }),
    ukt,
    kip,
    ipi,
    perKelompok: {
      1: kelompok[0],
      2: kelompok[1],
      3: kelompok[2],
      4: kelompok[3],
      5: kelompok[4],
      6: kelompok[5],
    },
    perUnit: [...perUnitPeta.entries()]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([unitId, nilai]) => ({ unitId, nilai })),
    perProdi,
    mahasiswa: {
      total: Math.round(m.jumlah * fm),
      rp0: Math.round(m.rp0 * fm),
    },
    persenRp0: m.persenRp0,
  };
}
