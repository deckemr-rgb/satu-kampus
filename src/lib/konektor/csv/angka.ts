// Penguraian nominal dari CSV ke rupiah utuh. Aritmetika BigInt: tidak ada pembulatan diam-diam.

export const SATUAN = {
  rupiah: 1n,
  ribu: 1_000n,
  juta: 1_000_000n,
  miliar: 1_000_000_000n,
} as const;
export type Satuan = keyof typeof SATUAN;
export type FormatAngka = "id-ID" | "polos";

const POLA: Record<FormatAngka, RegExp> = {
  // 1.234.567,89 atau 1234567,89 (titik pemisah ribuan, koma desimal)
  "id-ID": /^(-)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/,
  // 1234567.89 (tanpa pemisah ribuan, titik desimal)
  polos: /^(-)?(\d+)(?:\.(\d+))?$/,
};

export type HasilAngka =
  | { ok: true; nilai: number }
  | { ok: false; pesan: string };

/** Ubah teks bernominal ke rupiah utuh. Nilai yang tidak menghasilkan rupiah utuh ditolak. */
export function keRupiah(
  teks: string,
  satuan: Satuan,
  format: FormatAngka,
): HasilAngka {
  const t = teks.trim().replace(/^rp\.?\s*/i, "");
  const m = POLA[format].exec(t);
  if (!m) {
    const saran =
      format === "polos" && /\d\.\d{3}\./.test(t)
        ? ' Tampaknya memakai pemisah ribuan; nyatakan formatAngka "id-ID".'
        : format === "id-ID" && /^\d+\.\d{1,2}$/.test(t)
          ? " Titik di format id-ID adalah pemisah ribuan; desimal memakai koma."
          : "";
    return {
      ok: false,
      pesan: `"${teks}" bukan angka format ${format}.${saran}`,
    };
  }
  const [, minus, bulat, pecahan = ""] = m;
  const digit = BigInt(bulat.replaceAll(".", "") + pecahan);
  const penyebut = 10n ** BigInt(pecahan.length);
  const pembilang = digit * SATUAN[satuan];
  if (pembilang % penyebut !== 0n)
    return {
      ok: false,
      pesan: `"${teks}" ${satuan} tidak menghasilkan rupiah utuh.`,
    };
  const hasil = (minus ? -1n : 1n) * (pembilang / penyebut);
  if (hasil > 9_000_000_000_000_000n || hasil < -9_000_000_000_000_000n)
    return {
      ok: false,
      pesan: `"${teks}" ${satuan} melebihi batas 9×10¹⁵ rupiah.`,
    };
  return { ok: true, nilai: Number(hasil) };
}

/** Bilangan cacah (jumlah mahasiswa, tahun, bulan). Pemisah ribuan titik diizinkan pada format id-ID. */
export function keBulat(teks: string, format: FormatAngka): HasilAngka {
  const t = teks.trim();
  const pola = format === "id-ID" ? /^-?(\d{1,3}(?:\.\d{3})+|\d+)$/ : /^-?\d+$/;
  if (!pola.test(t))
    return { ok: false, pesan: `"${teks}" bukan bilangan bulat.` };
  return { ok: true, nilai: Number(t.replaceAll(".", "")) };
}

/** Kebalikan keRupiah untuk ekspor: rupiah utuh → teks dalam satuan dan format yang diminta. */
export function dariRupiah(
  nilai: number,
  satuan: Satuan,
  format: FormatAngka,
): string {
  const n = BigInt(nilai);
  const f = SATUAN[satuan];
  const neg = n < 0n;
  const a = neg ? -n : n;
  const bulat = (a / f).toString();
  const sisa = (a % f)
    .toString()
    .padStart(f.toString().length - 1, "0")
    .replace(/0+$/, "");
  const bulatF =
    format === "id-ID" ? bulat.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : bulat;
  const sep = format === "id-ID" ? "," : ".";
  return `${neg ? "-" : ""}${bulatF}${sisa && f > 1n ? sep + sisa : ""}`;
}
