// npm run server:tiruan — server REST tiruan di 127.0.0.1:3200 yang menyajikan data dummy.
// Konektor Rest: $env:KONEKTOR_KEUANGAN='rest'; $env:REST_BASE_URL='http://127.0.0.1:3200'; $env:REST_API_KEY='tiruan-lokal'
import { konektorDummy } from "@/lib/konektor/dummy";
import { mulaiServerTiruan } from "@/lib/konektor/rest/tiruan";

const port = Number(process.env.PORT_TIRUAN ?? 3200);
const { url } = await mulaiServerTiruan({
  port,
  apiKey: process.env.REST_API_KEY ?? "tiruan-lokal",
  sumber: konektorDummy(),
});
console.log(`Server tiruan berjalan di ${url} (Ctrl+C untuk berhenti)`);
