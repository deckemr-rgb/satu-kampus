"use server";

import { z } from "zod";
import { getDb } from "@/lib/db";
import { muatDataBasis } from "@/lib/snapshot";
import { hitungPendanaan } from "./pendanaan";
import { NAMA_PAKET_PENDANAAN } from "./pilihan-pendanaan";

const skemaPilihan = z.object({
  indeks: z
    .number()
    .int()
    .min(0)
    .max(NAMA_PAKET_PENDANAAN.length - 1),
  hemat: z.number().int().min(0).max(15),
  tekan: z.boolean(),
});

export async function muatPendanaan(pilihan: unknown) {
  const parameter = skemaPilihan.parse(pilihan);
  const basis = muatDataBasis(getDb());
  if (!basis) return null;
  try {
    return {
      ...hitungPendanaan(basis.data, basis.snapshotIds, parameter),
      labelSnapshot: basis.labelSnapshot,
    };
  } catch (error) {
    console.error(
      "Proyeksi pendanaan UKT gagal dihitung dari snapshot aktif.",
      error,
    );
    return null;
  }
}
