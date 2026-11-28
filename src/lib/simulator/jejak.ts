// Pembungkus AngkaTerjejak dan pembulatan bagian yang tetap berjumlah sama dengan total.
import type { Label, Sumber } from "@/lib/konektor/tipe";
import type { AngkaTerjejak } from "./tipe";

export function terjejak(
  nilai: number,
  rumus: string,
  input: Record<string, number>,
  sumber: Sumber[] = [],
  label: Label = "Simulasi",
): AngkaTerjejak {
  return { nilai, label, jejak: { rumus, input, sumber } };
}

/**
 * Membulatkan bagian ke rupiah utuh dengan metode sisa terbesar,
 * sehingga jumlah bagian sama persis dengan total. Seri memihak indeks terkecil.
 */
export function bulatkanBagian(bagian: number[], total: number): number[] {
  const bawah = bagian.map((v) => Math.floor(v));
  let sisa = total - bawah.reduce((a, v) => a + v, 0);
  const urut = bagian
    .map((v, i) => ({ i, pecahan: v - Math.floor(v) }))
    .sort((a, b) => b.pecahan - a.pecahan || a.i - b.i);
  for (let j = 0; sisa > 0 && urut.length > 0; j = (j + 1) % urut.length) {
    bawah[urut[j].i] += 1;
    sisa -= 1;
  }
  for (
    let j = urut.length - 1;
    sisa < 0 && urut.length > 0;
    j = (j - 1 + urut.length) % urut.length
  ) {
    bawah[urut[j].i] -= 1;
    sisa += 1;
  }
  return bawah;
}
