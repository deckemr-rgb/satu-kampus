// Konektor Rest/SQL di prototipe hanya boleh menuju localhost, kecuali IZINKAN_HOST_LUAR=1
// (tidak pernah disetel oleh agent pembangun).
const LOKAL = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

export function pastikanHostLokal(
  url: string,
  env: Record<string, string | undefined> = process.env,
) {
  const host = new URL(url).hostname;
  if (LOKAL.has(host)) return;
  if (env.IZINKAN_HOST_LUAR === "1") return;
  throw new Error(
    `Host ${host} ditolak. Prototipe hanya menyambung ke localhost (IZINKAN_HOST_LUAR tidak aktif).`,
  );
}
