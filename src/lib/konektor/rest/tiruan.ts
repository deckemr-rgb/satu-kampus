// Server tiruan lokal untuk konektor Rest. Hanya mengikat 127.0.0.1.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { AkademikConnector, KeuanganConnector } from "../tipe";

export type OpsiTiruan = {
  port?: number;
  apiKey: string;
  sumber: AkademikConnector & KeuanganConnector;
  /** ubah nama field keluar (untuk menguji pemetaan field konektor) */
  ganti?: Record<string, string>;
  /** jumlah respons 503 di awal (untuk menguji coba ulang) */
  gagalAwal?: number;
};

export async function mulaiServerTiruan(
  o: OpsiTiruan,
): Promise<{ url: string; tutup: () => Promise<void>; server: Server }> {
  let gagal = o.gagalAwal ?? 0;
  const ganti = o.ganti ?? {};
  const ubah = (x: unknown): unknown =>
    Array.isArray(x)
      ? x.map(ubah)
      : x && typeof x === "object"
        ? Object.fromEntries(
            Object.entries(x).map(([k, v]) => [ganti[k] ?? k, v]),
          )
        : x;
  const server = createServer(async (req, res) => {
    const kirim = (status: number, isi: unknown) => {
      res.writeHead(status, {
        "content-type": "application/json; charset=utf-8",
      });
      res.end(JSON.stringify(isi));
    };
    try {
      if (req.headers.authorization !== `Bearer ${o.apiKey}`)
        return kirim(401, { galat: "tidak berwenang" });
      if (gagal > 0) {
        gagal--;
        return kirim(503, { galat: "sibuk" });
      }
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const q = (k: string) => url.searchParams.get(k) ?? "";
      const s = o.sumber;
      const rute: Record<string, () => Promise<unknown>> = {
        "/v1/unit": () => s.unit(),
        "/v1/prodi": () => s.prodi(),
        "/v1/tahun-akademik": () => s.tahunAkademik(),
        "/v1/mahasiswa": () => s.mahasiswa(q("ta")),
        "/v1/tarif": () => s.tarif(q("ta")),
        "/v1/keuangan": () =>
          s.keuangan(Number(q("dari")), Number(q("sampai"))),
        "/v1/posisi": () => s.posisi(),
      };
      const f = rute[url.pathname];
      if (!f) return kirim(404, { galat: "tidak ada" });
      kirim(200, ubah(await f()));
    } catch (e) {
      kirim(500, { galat: e instanceof Error ? e.message : "galat" });
    }
  });
  await new Promise<void>((r) => server.listen(o.port ?? 0, "127.0.0.1", r));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    server,
    tutup: () =>
      new Promise<void>((r, j) => server.close((e) => (e ? j(e) : r()))),
  };
}
