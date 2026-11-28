// Paket opsi kebijakan siap banding (PROMPT §7.1). Setiap paket hanyalah skenario awal
// yang bisa diubah pimpinan. Tidak ada paket yang diberi label unggulan.
import type { Asumsi, Skenario, TuasDipilih } from "@/lib/simulator";

const M = 1_000_000_000;

const efisiensiBawaan: TuasDipilih = {
  id: "efisiensi",
  butir: [
    { kategori: "barangJasa", unitId: null, persen: 0.05 },
    { kategori: "perjalanan", unitId: null, persen: 0.2 },
  ],
  pagu: null,
};

type Rancangan = Pick<
  Skenario,
  "id" | "nama" | "tahunMulai" | "horizon" | "tuas"
>;

const RANCANGAN: Rancangan[] = [
  {
    id: "paket-efisiensi-dulu",
    nama: "Efisiensi dulu",
    tahunMulai: { 3: 2027, 4: 2028, 5: 2029, 6: 2030 },
    horizon: { dari: 2027, sampai: 2031 },
    tuas: [
      efisiensiBawaan,
      { id: "overhead", persen: 0.05 },
      { id: "surplus", porsi: 0.5 },
      { id: "danaAbadi", setoran: 0 },
    ],
  },
  {
    id: "paket-kemitraan-riset",
    nama: "Kemitraan dan riset",
    tahunMulai: { 3: 2027, 4: 2028, 5: 2029, 6: 2030 },
    horizon: { dari: 2027, sampai: 2031 },
    tuas: [
      { id: "overhead", persen: 0.12 },
      { id: "margin", persen: 0.03 },
      { id: "tarif", persen: 0.05, bukaReguler: false },
      {
        id: "efisiensi",
        butir: [{ kategori: "barangJasa", unitId: null, persen: 0.02 }],
        pagu: null,
      },
      { id: "surplus", porsi: 0.3 },
      { id: "danaAbadi", setoran: 0 },
    ],
  },
  {
    id: "paket-filantropi-eksternal",
    nama: "Filantropi dan sumber eksternal",
    tahunMulai: { 3: 2028, 4: 2029, 5: 2030, 6: 2031 },
    horizon: { dari: 2027, sampai: 2031 },
    tuas: [
      { id: "sumbangan", target: 25 * M, pertumbuhan: 0.2 },
      // Sumber eksternal dari katalog diisi di S4; sampai itu kapasitasnya nol.
      { id: "eksternal", butir: [] },
      { id: "overhead", persen: 0.05 },
      { id: "surplus", porsi: 0.4 },
      // Setoran dari wakaf/donasi ke dana abadi, bukan dari kas operasional.
      { id: "danaAbadi", setoran: 20 * M },
    ],
  },
  {
    id: "paket-bertahap-hati-hati",
    nama: "Bertahap hati-hati",
    tahunMulai: { 3: 2027, 4: 2029, 5: 2031, 6: 2033 },
    horizon: { dari: 2027, sampai: 2035 },
    tuas: [
      {
        id: "efisiensi",
        butir: [
          { kategori: "barangJasa", unitId: null, persen: 0.03 },
          { kategori: "perjalanan", unitId: null, persen: 0.1 },
        ],
        pagu: null,
      },
      { id: "overhead", persen: 0.08 },
      { id: "surplus", porsi: 0.3 },
      { id: "danaAbadi", setoran: 0 },
    ],
  },
  {
    id: "paket-cepat-penuh",
    nama: "Cepat penuh",
    tahunMulai: { 3: 2027, 4: 2027, 5: 2027, 6: 2027 },
    horizon: { dari: 2027, sampai: 2031 },
    tuas: [
      efisiensiBawaan,
      { id: "overhead", persen: 0.12 },
      { id: "margin", persen: 0.03 },
      { id: "tarif", persen: 0.05, bukaReguler: false },
      { id: "sumbangan", target: 25 * M, pertumbuhan: 0.1 },
      { id: "surplus", porsi: 1 },
      { id: "danaAbadi", setoran: 0 },
    ],
  },
];

/** Ringkasan arah setiap paket untuk layar banding (tanpa penilaian). */
export const ARAH_PAKET: Record<string, string> = {
  "paket-efisiensi-dulu":
    "Menutup celah terutama dari penghematan barang dan jasa serta perjalanan, kelompok dibebaskan satu per tahun mulai 2027.",
  "paket-kemitraan-riset":
    "Bertumpu pada overhead kontrak, margin unit usaha, dan tarif nonreguler; kelompok dibebaskan satu per tahun mulai 2027.",
  "paket-filantropi-eksternal":
    "Bertumpu pada sumbangan dan sumber eksternal yang kepastiannya rendah; pembebasan dimulai 2028.",
  "paket-bertahap-hati-hati":
    "Pembebasan dua tahun sekali sampai 2033 dengan tuas moderat; horizon diperpanjang sampai 2035.",
  "paket-cepat-penuh":
    "Semua kelompok bebas sejak 2027 dengan seluruh tuas aktif, termasuk seluruh surplus baseline.",
};

export function paketAwal(asumsi: Asumsi, snapshotIds: string[]): Skenario[] {
  return RANCANGAN.map((r) => ({
    ...r,
    urutanKelompok: [3, 4, 5, 6],
    hapusIpi: false,
    kipDihentikan: true,
    asumsi,
    efekLanjutan: { mandiri: false, elastisitas: false },
    snapshotIds,
  }));
}
