// Mencetak ringkasan lima paket dan uji tekanan pada data seed penuh (tanpa DB, tanpa jaringan).
import { performance } from "node:perf_hooks";
import { bangkitDataset } from "@/data/seed";
import { paketAwal } from "@/fitur/ukt/paket";
import {
  asumsiBawaan,
  hitungSkenario,
  MODE,
  ringkasPaket,
  TEKANAN_SIAP,
  ujiTekanan,
} from "@/lib/simulator";

const M = (v: number) =>
  `Rp${(v / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M`;
const data = bangkitDataset();
const asumsi = asumsiBawaan(data);
console.log("Asumsi bawaan:");
for (const [k, v] of Object.entries(asumsi.jejak)) console.log(`  ${k}: ${v}`);

for (const p of paketAwal(asumsi.nilai, [])) {
  const mulai = performance.now();
  const h = hitungSkenario(data, p);
  const ms = performance.now() - mulai;
  const r = ringkasPaket(h);
  console.log(`\n${p.nama} (${ms.toFixed(1)} ms)`);
  for (const mode of MODE) {
    const x = r.perMode[mode];
    const t = h.perMode[mode].perTahun;
    console.log(
      `  ${mode}: Rp0 penuh ${x.tahunRp0Penuh ?? "-"}, defisit [${x.tahunDefisit.join(", ")}], cadangan terendah ${M(x.cadanganTerendah.nilai)} (${x.cadanganTerendah.tahun}), kepastian ${x.kepastian.skor.toFixed(2)}`,
    );
    console.log(
      `    celah ${t.map((y) => M(y.celah.nilai)).join(" | ")}\n    sisa  ${t.map((y) => M(y.sisaCelah.nilai)).join(" | ")}\n    surplus akhir ${t.map((y) => M(y.surplusAkhir.nilai)).join(" | ")}`,
    );
  }
  for (const tk of TEKANAN_SIAP) {
    const u = ujiTekanan(data, p, tk);
    console.log(
      `  · ${tk.nama}: ${MODE.map((m) => `${m} defisit pertama ${u.perMode[m].tahunDefisitPertama ?? "-"}, kebutuhan ${M(u.perMode[m].kebutuhanCadanganTambahan)}`).join("; ")}`,
    );
  }
}
