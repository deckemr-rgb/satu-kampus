// Pembangkit data akademik dummy (label Simulasi), dikalibrasi ke angka publik §6.
import { mahasiswaBaru2025, pendapatan2024 } from "@/data/resmi";
import type {
  BarisMahasiswa,
  BarisTarif,
  Jenjang,
  Label,
  Prodi,
} from "@/lib/konektor/tipe";
import { pendapatanUktTahunan } from "./kalibrasi";
import { bagiSisaTerbesar, rng, slug } from "./prng";
import {
  daftarProdiPasca,
  FAKULTAS,
  type KategoriPasca,
  PRODI_PROFESI,
  PRODI_SV,
  type Rumpun,
} from "./struktur";

export const TAHUN_AKADEMIK = ["2024/2025", "2025/2026"] as const;
const TA_TERKINI = "2025/2026";

/** Peluang bertahan per tahun ke-k sejak masuk (k = 0..3). */
const BERTAHAN: Record<Jenjang, readonly number[]> = {
  S1: [1, 0.985, 0.97, 0.955],
  SV: [1, 0.98, 0.96, 0.94],
  S2: [1, 0.93, 0.28, 0.12],
  S3: [1, 0.97, 0.94, 0.85],
  Profesi: [1, 0.88, 0.2, 0.1],
  Spesialis: [1, 0.97, 0.94, 0.9],
};
/**
 * Jumlah aktif TA 2025/2026 per jenjang: total ≈ 65.000 (±2%) dengan proporsi data lama ±2 pp.
 * S2 dan S3 di bawah proporsi lama supaya SPP+UKT seluruh jenjang tetap dalam ±3% laporan 2024.
 */
export const TARGET_AKTIF_2025: Record<Jenjang, number> = {
  SV: 6_401,
  S1: 39_448,
  S2: 11_700,
  S3: 2_470,
  Profesi: 2_580,
  Spesialis: 1_565,
};
const PERTUMBUHAN_ANGKATAN = 0.015;
const ASUPAN_IUP: Record<number, number> = {
  2021: 1_060,
  2022: 1_070,
  2023: 1_080,
  2024: 1_090,
  2025: 1_100,
};
const ANGKATAN = [2021, 2022, 2023, 2024, 2025] as const;

const bulat = (x: number, kelipatan: number) =>
  Math.round(x / kelipatan) * kelipatan;

/** Asupan per angkatan 2021–2025 yang menghasilkan TARGET_AKTIF_2025 di TA 2025/2026. */
function asupan(jenjang: Jenjang): Record<number, number> {
  const s = BERTAHAN[jenjang];
  const g = 1 + PERTUMBUHAN_ANGKATAN;
  const T = TARGET_AKTIF_2025[jenjang];
  const tetap =
    jenjang === "S1"
      ? mahasiswaBaru2025.nilai.s1
      : jenjang === "SV"
        ? mahasiswaBaru2025.nilai.vokasi
        : null;
  const hasil: Record<number, number> = {};
  if (tetap != null) {
    const penyebut = s[1] + s[2] / g + s[3] / g ** 2;
    const j0 = (T - tetap * s[0]) / penyebut;
    hasil[2025] = tetap;
    for (let k = 1; k <= 4; k++)
      hasil[2025 - k] = Math.round(j0 / g ** (k - 1));
  } else {
    const penyebut = s[0] + s[1] / g + s[2] / g ** 2 + s[3] / g ** 3;
    const i0 = T / penyebut;
    for (let k = 0; k <= 4; k++) hasil[2025 - k] = Math.round(i0 / g ** k);
  }
  return hasil;
}

type ProfilUkt = {
  t6: number;
  porsiKelompok: [number, number, number, number, number, number];
  porsiKip: number;
  porsiJalur: { SNBP: number; SNBT: number; Mandiri: number };
  ipiMandiri: number;
  bkt: number;
};

// Kelompok 6 per semester Rp7,5–24,7 jt. Kedokteran di batas atas.
const RENTANG_T6: Record<Rumpun, [number, number]> = {
  kesehatan: [8_500_000, 12_000_000],
  teknik: [7_500_000, 9_000_000],
  sains: [7_500_000, 8_500_000],
  agro: [7_500_000, 8_000_000],
  soshum: [7_500_000, 8_000_000],
};
const RENTANG_IPI: Record<Rumpun, [number, number]> = {
  kesehatan: [50_000_000, 100_000_000],
  teknik: [20_000_000, 60_000_000],
  sains: [10_000_000, 40_000_000],
  agro: [0, 30_000_000],
  soshum: [0, 40_000_000],
};

const T6_KHUSUS: Record<string, number> = {
  "s1-kedokteran": 24_700_000,
  "s1-kedokteran-gigi": 20_000_000,
};

function profilUkt(
  prodiId: string,
  rumpun: Rumpun,
  vokasi: boolean,
): ProfilUkt {
  const r = rng(`ukt:${prodiId}`);
  const [a, b] = vokasi ? [4_000_000, 6_500_000] : RENTANG_T6[rumpun];
  const t6 = T6_KHUSUS[prodiId] ?? bulat(r.antara(a, b), 100_000);
  const porsiKip = r.antara(0.08, 0.15);
  const rendah = r.antara(Math.max(0.22, porsiKip + 0.05), 0.25);
  const k1 = rendah * r.antara(0.3, 0.6);
  const tengah = r.antara(0.38, 0.4);
  const w = [r.antara(0.4, 0.45), r.antara(0.3, 0.35), r.antara(0.2, 0.25)];
  const sw = w[0] + w[1] + w[2];
  const porsiKelompok: ProfilUkt["porsiKelompok"] = [
    k1,
    rendah - k1,
    (tengah * w[0]) / sw,
    (tengah * w[1]) / sw,
    (tengah * w[2]) / sw,
    1 - rendah - tengah,
  ];
  const snbp = r.antara(0.3, 0.4);
  const snbt = r.antara(0.4, 0.45);
  const [ia, ib] = vokasi ? [0, 20_000_000] : RENTANG_IPI[rumpun];
  return {
    t6,
    porsiKelompok,
    porsiKip,
    porsiJalur: { SNBP: snbp, SNBT: snbt, Mandiri: 1 - snbp - snbt },
    ipiMandiri: bulat(r.antara(ia, ib), 5_000_000),
    bkt: bulat(t6 * r.antara(1.05, 1.5), 100_000),
  };
}

/** Tarif kelompok k (1–6) jalur SNBP/SNBT. Kelompok 1–2 Rp0; 3/4/5 = 25/50/75% kelompok 6. */
export function tarifKelompok(t6: number, k: number): number {
  return [
    0,
    0,
    bulat(t6 * 0.25, 1_000),
    bulat(t6 * 0.5, 1_000),
    bulat(t6 * 0.75, 1_000),
    t6,
  ][k - 1];
}
const FAKTOR_MANDIRI = 1.4;

const PORSI_PASCA: Record<KategoriPasca, number> = {
  Reguler: 0.8,
  "Kerja Sama": 0.12,
  Internasional: 0.04,
  Eksekutif: 0.04,
};

export type DataAkademik = {
  prodi: Prodi[];
  mahasiswa: BarisMahasiswa[];
  tarif: BarisTarif[];
};

type DefProdi = Prodi & {
  bobot: number;
  rumpun: Rumpun;
  ukt?: ProfilUkt;
  tarifIup?: number;
  pasca?: {
    tarif: Partial<Record<KategoriPasca, { ukt: number; label: Label }>>;
    bkt: number | null;
  };
  tarifProfesi?: number;
};

function susunProdi(): DefProdi[] {
  const daftar: DefProdi[] = [];
  for (const f of FAKULTAS) {
    const rIup = rng(`iup:${f.id}`);
    const tarifIup = bulat(rIup.antara(20_000_000, 32_000_000), 500_000);
    for (const nama of f.s1) {
      const id = `s1-${slug(nama)}`;
      const r = rng(`bobot:${id}`);
      daftar.push({
        id,
        nama,
        unitId: f.id,
        jenjang: "S1",
        iup: f.iup.includes(nama),
        bobot: r.antara(70, 190) * (id === "s1-kedokteran" ? 1.6 : 1),
        rumpun: f.rumpun,
        ukt: profilUkt(id, f.rumpun, false),
        tarifIup: f.iup.includes(nama) ? tarifIup : undefined,
      });
    }
  }
  for (const nama of PRODI_SV) {
    const id = `sv-${slug(nama)}`;
    daftar.push({
      id,
      nama,
      unitId: "sv",
      jenjang: "SV",
      iup: false,
      bobot: rng(`bobot:${id}`).antara(70, 170),
      rumpun: "teknik",
      ukt: profilUkt(id, "teknik", true),
    });
  }
  for (const p of daftarProdiPasca()) {
    daftar.push({
      id: p.id,
      nama: p.nama,
      unitId: p.unitId,
      jenjang: p.jenjang,
      iup: false,
      bobot: rng(`bobot:${p.id}`).antara(10, 60),
      rumpun: "soshum",
      pasca: { tarif: p.tarif, bkt: p.bkt },
    });
  }
  for (const p of PRODI_PROFESI) {
    const id = `profesi-${slug(p.nama)}`;
    daftar.push({
      id,
      nama: p.nama,
      unitId: p.unitId,
      jenjang: "Profesi",
      iup: false,
      bobot: p.bobot,
      rumpun: "kesehatan",
      tarifProfesi: p.tarif,
    });
  }
  return daftar.sort((a, b) => a.id.localeCompare(b.id));
}

function asupanProdi(
  daftar: DefProdi[],
  jenjang: Jenjang,
  total: Record<number, number>,
  iup = false,
) {
  const kelompok = daftar.filter(
    (p) => p.jenjang === jenjang && (!iup || p.iup),
  );
  const hasil = new Map<string, Record<number, number>>();
  for (const p of kelompok) hasil.set(p.id, {});
  for (const a of ANGKATAN) {
    const bobot = kelompok.map((p) =>
      iup ? rng(`bobot-iup:${p.id}`).antara(20, 60) : p.bobot,
    );
    const bagi = bagiSisaTerbesar(total[a], bobot);
    kelompok.forEach((p, i) => {
      (hasil.get(p.id) as Record<number, number>)[a] = bagi[i];
    });
  }
  return hasil;
}

function bangkitAkademikMentah(): DataAkademik {
  const daftar = susunProdi();
  const mahasiswa: BarisMahasiswa[] = [];
  const tarif: BarisTarif[] = [];

  const asupanJenjang = Object.fromEntries(
    (Object.keys(TARGET_AKTIF_2025) as Jenjang[]).map((j) => [j, asupan(j)]),
  ) as Record<Jenjang, Record<number, number>>;
  const asupanS1Reguler = Object.fromEntries(
    ANGKATAN.map((a) => [a, asupanJenjang.S1[a] - ASUPAN_IUP[a]]),
  ) as Record<number, number>;

  const perProdi = new Map<string, Record<number, number>>();
  for (const [j, tot] of Object.entries({
    ...asupanJenjang,
    S1: asupanS1Reguler,
  }) as [Jenjang, Record<number, number>][]) {
    for (const [id, v] of asupanProdi(daftar, j, tot)) perProdi.set(id, v);
  }
  const perProdiIup = asupanProdi(daftar, "S1", ASUPAN_IUP, true);

  for (const ta of TAHUN_AKADEMIK) {
    const tahun = Number(ta.slice(0, 4));
    const labelTarif = (l: Label): Label =>
      ta === TA_TERKINI ? l : l === "Resmi" ? "Estimasi" : l;
    for (const p of daftar) {
      const asp = perProdi.get(p.id) as Record<number, number>;
      const jumlahAktif = (asupanAngkatan: number, k: number) =>
        Math.round(asupanAngkatan * BERTAHAN[p.jenjang][k]);
      const dasar = {
        tahunAkademik: ta,
        unitId: p.unitId,
        prodiId: p.id,
        jenjang: p.jenjang,
      };

      if (p.ukt) {
        const u = p.ukt;
        const jalur = ["SNBP", "SNBT", "Mandiri"] as const;
        const uktKip = tarifKelompok(u.t6, 3);
        for (const j of jalur) {
          for (let k = 1; k <= 6; k++) {
            const ukt = Math.round(
              tarifKelompok(u.t6, k) * (j === "Mandiri" ? FAKTOR_MANDIRI : 1),
            );
            tarif.push({
              ...dasar,
              jalur: j,
              kelompokUkt: k as 1,
              uktPerSemester: j === "Mandiri" ? bulat(ukt, 1_000) : ukt,
              ipi: j === "Mandiri" ? u.ipiMandiri : 0,
              bkt: u.bkt,
              uktKipPerSemester: k <= 2 ? uktKip : null,
              label: "Simulasi",
            });
          }
        }
        for (let k = 0; k < 4; k++) {
          const angkatan = tahun - k;
          const n = jumlahAktif(asp[angkatan], k);
          const sel = jalur.flatMap((j) =>
            u.porsiKelompok.map((pk, i) => ({
              j,
              kel: i + 1,
              w: u.porsiJalur[j] * pk,
            })),
          );
          const isi = bagiSisaTerbesar(
            n,
            sel.map((s) => s.w),
          );
          // KIP hanya di kelompok 1–2 jalur SNBP/SNBT, dibatasi kapasitas sel.
          const target = Math.round(n * u.porsiKip);
          const idxKip = sel
            .map((_, i) => i)
            .filter((i) => sel[i].kel <= 2 && sel[i].j !== "Mandiri");
          const kapasitas = idxKip.reduce((a, i) => a + isi[i], 0);
          const kipTotal = Math.min(target, kapasitas);
          const kipBagi = bagiSisaTerbesar(
            kipTotal,
            idxKip.map((i) => isi[i] + 1e-9),
          );
          const kip = new Map(
            idxKip.map((i, x) => [i, Math.min(kipBagi[x], isi[i])]),
          );
          sel.forEach((s, i) => {
            mahasiswa.push({
              ...dasar,
              jalur: s.j,
              kelompokUkt: s.kel as 1,
              angkatan,
              jumlah: isi[i],
              jumlahKip: kip.get(i) ?? 0,
            });
          });
        }
      }

      if (p.tarifIup != null) {
        const aspIup = perProdiIup.get(p.id) as Record<number, number>;
        tarif.push({
          ...dasar,
          jalur: "IUP",
          kelompokUkt: null,
          uktPerSemester: p.tarifIup,
          ipi: 0,
          bkt: null,
          uktKipPerSemester: null,
          label: "Simulasi",
        });
        for (let k = 0; k < 4; k++) {
          const angkatan = tahun - k;
          mahasiswa.push({
            ...dasar,
            jalur: "IUP",
            kelompokUkt: null,
            angkatan,
            jumlah: jumlahAktif(aspIup[angkatan], k),
            jumlahKip: 0,
          });
        }
      }

      if (p.pasca) {
        const kat = (Object.keys(p.pasca.tarif) as KategoriPasca[]).sort();
        for (const j of kat) {
          const t = p.pasca.tarif[j] as { ukt: number; label: Label };
          tarif.push({
            ...dasar,
            jalur: j,
            kelompokUkt: null,
            uktPerSemester: t.ukt,
            ipi: 0,
            bkt: p.pasca.bkt,
            uktKipPerSemester: null,
            label: labelTarif(t.label),
          });
        }
        for (let k = 0; k < 4; k++) {
          const angkatan = tahun - k;
          const n = jumlahAktif(asp[angkatan], k);
          const isi = bagiSisaTerbesar(
            n,
            kat.map((j) => PORSI_PASCA[j]),
          );
          kat.forEach((j, i) => {
            mahasiswa.push({
              ...dasar,
              jalur: j,
              kelompokUkt: null,
              angkatan,
              jumlah: isi[i],
              jumlahKip: 0,
            });
          });
        }
      }

      if (p.tarifProfesi != null) {
        tarif.push({
          ...dasar,
          jalur: "Reguler",
          kelompokUkt: null,
          uktPerSemester: p.tarifProfesi,
          ipi: 0,
          bkt: null,
          uktKipPerSemester: null,
          label: "Estimasi",
        });
        for (let k = 0; k < 4; k++) {
          const angkatan = tahun - k;
          mahasiswa.push({
            ...dasar,
            jalur: "Reguler",
            kelompokUkt: null,
            angkatan,
            jumlah: jumlahAktif(asp[angkatan], k),
            jumlahKip: 0,
          });
        }
      }
    }
  }

  kalibrasiTarifIup(mahasiswa, tarif);
  const prodi: Prodi[] = daftar.map(({ id, nama, unitId, jenjang, iup }) => ({
    id,
    nama,
    unitId,
    jenjang,
    iup,
  }));
  return { prodi, mahasiswa, tarif };
}

export const RENTANG_TARIF_IUP = [20_000_000, 50_000_000] as const;

/**
 * Tuas kalibrasi terakhir: skala tarif IUP per fakultas agar SPP+UKT TA 2024/2025
 * (mahasiswa × tarif × 2 semester) mendekati SPP+UKT 2024 di laporan keuangan.
 * Tarif dibatasi Rp20–50 jt per semester dan dibulatkan ke Rp500 rb.
 */
function kalibrasiTarifIup(mahasiswa: BarisMahasiswa[], tarif: BarisTarif[]) {
  const ta = "2024/2025";
  const m = mahasiswa.filter((b) => b.tahunAkademik === ta);
  const t = tarif.filter((b) => b.tahunAkademik === ta);
  const iup = pendapatanUktTahunan(m, t, (b) => b.jalur === "IUP");
  const lain = pendapatanUktTahunan(m, t, (b) => b.jalur !== "IUP");
  const skala = (pendapatan2024.nilai.sppUkt - lain) / iup;
  const [min, maks] = RENTANG_TARIF_IUP;
  for (const b of tarif) {
    if (b.jalur !== "IUP") continue;
    b.uktPerSemester = Math.min(
      maks,
      Math.max(min, bulat(b.uktPerSemester * skala, 500_000)),
    );
  }
}

let tembolok: DataAkademik | null = null;
export function bangkitAkademik(): DataAkademik {
  tembolok ??= bangkitAkademikMentah();
  return tembolok;
}
