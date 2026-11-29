import type { TuasDipilih } from "@/lib/simulator/tipe";

export type PilihanPendanaan = {
  indeks: number;
  hemat: number;
  tekan: boolean;
};
export const PILIHAN_PENDANAAN_AWAL = { indeks: 0, hemat: 5, tekan: false };
export const NAMA_PAKET_PENDANAAN = [
  "Efisiensi dulu",
  "Kemitraan dan riset",
  "Bertahap hati-hati",
  "Filantropi dan sumber eksternal",
  "Cepat penuh",
] as const;

export const NAMA_TUAS_PENDANAAN: Record<TuasDipilih["id"], string> = {
  efisiensi: "Efisiensi belanja",
  overhead: "Overhead kontrak",
  margin: "Margin unit usaha",
  tarif: "Tambahan tarif nonreguler",
  sumbangan: "Sumbangan baru",
  eksternal: "Pendanaan eksternal",
  surplus: "Alokasi surplus dasar",
  danaAbadi: "Imbal hasil dana abadi",
};
