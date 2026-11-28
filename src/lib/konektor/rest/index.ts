// Kerangka konektor Rest: BASE_URL dan API_KEY dari env, pemetaan field, batas waktu, coba ulang.
// Di prototipe hanya diuji terhadap server tiruan lokal (scripts/server-tiruan.ts).
import { z } from "zod";
import { pastikanHostLokal } from "../jaga-host";
import {
  type KonektorAkademik,
  type KonektorKeuangan,
  SkemaBarisKeuangan,
  SkemaBarisMahasiswa,
  SkemaBarisTarif,
  SkemaPosisi,
  SkemaProdi,
  SkemaUnit,
} from "../tipe";

export type OpsiRest = {
  baseUrl: string;
  apiKey: string;
  /** nama field di sumber → nama field Satu Kampus, berlaku untuk semua objek */
  peta?: Record<string, string>;
  batasWaktuMs?: number;
  cobaUlang?: number;
  env?: Record<string, string | undefined>;
};

export class GalatRest extends Error {
  constructor(
    pesan: string,
    public status?: number,
  ) {
    super(pesan);
  }
}

const jeda = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function konektorRest(o: OpsiRest): KonektorAkademik & KonektorKeuangan {
  pastikanHostLokal(o.baseUrl, o.env);
  if (!o.apiKey)
    throw new Error("API key konektor Rest kosong (REST_API_KEY).");
  const dasar = o.baseUrl.replace(/\/+$/, "");
  const peta = o.peta ?? {};
  const petakan = (x: unknown): unknown =>
    Array.isArray(x)
      ? x.map(petakan)
      : x && typeof x === "object"
        ? Object.fromEntries(
            Object.entries(x).map(([k, v]) => [peta[k] ?? k, v]),
          )
        : x;

  async function ambil<T>(
    jalur: string,
    skema: z.ZodType<T>,
    q: Record<string, string | number> = {},
  ): Promise<T> {
    const url = new URL(dasar + jalur);
    for (const [k, v] of Object.entries(q)) url.searchParams.set(k, String(v));
    const percobaan = 1 + (o.cobaUlang ?? 2);
    let galatAkhir: unknown;
    for (let i = 0; i < percobaan; i++) {
      try {
        const res = await fetch(url, {
          headers: {
            authorization: `Bearer ${o.apiKey}`,
            accept: "application/json",
          },
          signal: AbortSignal.timeout(o.batasWaktuMs ?? 10_000),
          redirect: "error",
        });
        if (res.status >= 500 || res.status === 429)
          throw new GalatRest(`Server ${res.status}`, res.status);
        if (!res.ok)
          throw new GalatRest(
            `Permintaan ${jalur} ditolak (${res.status})`,
            res.status,
          );
        return skema.parse(petakan(await res.json()));
      } catch (e) {
        galatAkhir = e;
        const bisaUlang =
          !(e instanceof GalatRest) ||
          e.status === undefined ||
          e.status >= 500 ||
          e.status === 429;
        if (!bisaUlang || e instanceof z.ZodError || i === percobaan - 1) break;
        await jeda(200 * 2 ** i);
      }
    }
    throw galatAkhir;
  }

  return {
    info: {
      jenis: "rest",
      deskripsi: `REST ${new URL(dasar).host}`,
      label: "Simulasi",
    },
    unit: () => ambil("/v1/unit", z.array(SkemaUnit)),
    prodi: () => ambil("/v1/prodi", z.array(SkemaProdi)),
    tahunAkademik: () => ambil("/v1/tahun-akademik", z.array(z.string())),
    mahasiswa: (ta) =>
      ambil("/v1/mahasiswa", z.array(SkemaBarisMahasiswa), { ta }),
    tarif: (ta) => ambil("/v1/tarif", z.array(SkemaBarisTarif), { ta }),
    keuangan: (dari, sampai) =>
      ambil("/v1/keuangan", z.array(SkemaBarisKeuangan), { dari, sampai }),
    posisi: () => ambil("/v1/posisi", z.array(SkemaPosisi)),
  };
}
