// npm run data:contoh-impor — tulis contoh berkas CSV + manifest ke data/impor dari data dummy.
// Keuangan dalam juta rupiah dengan format id-ID, seperti ekspor spreadsheet umumnya.
import path from "node:path";
import { bangkitDataset } from "@/data/seed";
import { eksporCsv } from "@/lib/konektor/csv/ekspor";

const folder = process.env.CSV_FOLDER ?? path.join("data", "impor");
eksporCsv(bangkitDataset(), folder, {
  "keuangan.csv": { satuan: "juta", formatAngka: "id-ID", pemisah: ";" },
  "posisi.csv": { satuan: "juta", formatAngka: "id-ID", pemisah: ";" },
});
console.log(`Contoh impor ditulis ke ${folder}`);
