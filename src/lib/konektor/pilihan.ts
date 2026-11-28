// Pemilihan konektor per domain lewat env. Berkas ini tidak mengimpor implementasi,
// sehingga aman dipakai halaman untuk menampilkan status.
import type { Domain } from "./tipe";

export const JENIS_KONEKTOR = ["dummy", "csv", "rest", "sql"] as const;
export type JenisKonektor = (typeof JENIS_KONEKTOR)[number];

const VAR: Record<Domain, string> = {
  akademik: "KONEKTOR_AKADEMIK",
  keuangan: "KONEKTOR_KEUANGAN",
};

export function namaVariabel(domain: Domain) {
  return VAR[domain];
}

export function jenisKonektor(
  domain: Domain,
  env: Record<string, string | undefined> = process.env,
): JenisKonektor {
  const nilai = (env[VAR[domain]] ?? "").trim().toLowerCase() || "dummy";
  if (!(JENIS_KONEKTOR as readonly string[]).includes(nilai))
    throw new Error(
      `${VAR[domain]}=${nilai} tidak dikenal. Pilihan: ${JENIS_KONEKTOR.join(", ")}`,
    );
  return nilai as JenisKonektor;
}
