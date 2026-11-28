// Konektor Dummy: membaca dataset seed deterministik (label Simulasi).
import { bangkitDataset } from "@/data/seed";
import type { KonektorAkademik, KonektorKeuangan } from "../tipe";

const info = {
  jenis: "dummy",
  deskripsi: "Data dummy berbenih, dikalibrasi ke angka publik UGM",
  label: "Simulasi",
} as const;

function adaTa(ta: string) {
  if (!bangkitDataset().mahasiswa.some((m) => m.tahunAkademik === ta))
    throw new Error(`Tahun akademik tidak tersedia di data dummy: ${ta}`);
}

export function konektorDummy(): KonektorAkademik & KonektorKeuangan {
  return {
    info,
    unit: async () => bangkitDataset().unit,
    prodi: async () => bangkitDataset().prodi,
    tahunAkademik: async () =>
      [
        ...new Set(bangkitDataset().mahasiswa.map((m) => m.tahunAkademik)),
      ].sort(),
    mahasiswa: async (ta) => {
      adaTa(ta);
      return bangkitDataset().mahasiswa.filter((m) => m.tahunAkademik === ta);
    },
    tarif: async (ta) => {
      adaTa(ta);
      return bangkitDataset().tarif.filter((t) => t.tahunAkademik === ta);
    },
    keuangan: async (dari, sampai) =>
      bangkitDataset().keuangan.filter(
        (k) => k.tahun >= dari && k.tahun <= sampai,
      ),
    posisi: async () => bangkitDataset().posisi,
  };
}
