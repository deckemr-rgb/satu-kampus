// PRNG berbenih. Tanpa sumber acak bawaan, jam sistem, atau UUID acak.
// Setiap topik punya aliran sendiri (rng("tarif:teknik-sipil")) sehingga hasil tidak
// bergantung pada urutan pemanggilan.

export const BENIH = "satu-kampus/2026-11-26";

function fnv1a(teks: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < teks.length; i++) {
    h ^= teks.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export type Rng = {
  /** [0, 1) */
  next(): number;
  antara(min: number, maks: number): number;
  bulat(min: number, maks: number): number;
};

export function rng(topik: string): Rng {
  let a = fnv1a(`${BENIH}:${topik}`);
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    antara: (min, maks) => min + (maks - min) * next(),
    bulat: (min, maks) => Math.floor(min + (maks - min + 1) * next()),
  };
}

/** Bagi total bulat menurut bobot dengan metode sisa terbesar. Jumlah hasil = total persis. */
export function bagiSisaTerbesar(
  total: number,
  bobot: readonly number[],
): number[] {
  if (!Number.isInteger(total) || total < 0)
    throw new Error(`total harus bilangan bulat ≥ 0: ${total}`);
  if (total === 0) return bobot.map(() => 0);
  const pembagi = bobot.reduce((a, b) => a + b, 0);
  if (bobot.length === 0 || pembagi <= 0) {
    if (total === 0) return bobot.map(() => 0);
    throw new Error("bobot kosong untuk total > 0");
  }
  // Untuk nominal besar, hitung kuota dengan BigInt supaya tidak kehilangan presisi.
  const b = bobot.map((x) => BigInt(Math.round((x / pembagi) * 1e9)));
  const jb = b.reduce((x, y) => x + y, 0n);
  const t = BigInt(total);
  const dasar = b.map((x) => (t * x) / jb);
  const sisa = b.map((x, i) => ({ i, r: (t * x) % jb }));
  let kurang = t - dasar.reduce((x, y) => x + y, 0n);
  sisa.sort((p, q) => (q.r > p.r ? 1 : q.r < p.r ? -1 : p.i - q.i));
  for (let k = 0; kurang > 0n; k++, kurang--)
    dasar[sisa[k % sisa.length].i] += 1n;
  return dasar.map((x) => Number(x));
}

export function slug(teks: string): string {
  return teks
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
