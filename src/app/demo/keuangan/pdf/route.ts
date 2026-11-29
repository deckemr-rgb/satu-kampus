import { laporanContoh } from "@/fitur/operasional/ai-auditor/contoh";
import { buatPdfAudit } from "@/fitur/operasional/ai-auditor/pdf";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const laporan = laporanContoh.find(
    ({ id }) => id === searchParams.get("laporan"),
  );
  const versi = searchParams.get("versi") ?? "awal";
  if (!laporan || (versi !== "awal" && versi !== "koreksi")) {
    return new Response("Laporan contoh tidak ditemukan.", { status: 404 });
  }

  const bytes = await buatPdfAudit(laporan, versi === "koreksi");
  return new Response(Uint8Array.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="laporan-${laporan.id}-${versi}.pdf"`,
    },
  });
}
