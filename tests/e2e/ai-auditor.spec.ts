import { expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

test("AI Auditor menyajikan PDF sumber dan koreksi dengan baris tersorot", async ({
  page,
  request,
}) => {
  await page.goto("/demo/keuangan");
  const auditor = page.getByRole("region", { name: "AI Auditor" });
  const pdfAwal = auditor.getByRole("link", { name: "Buka PDF laporan dummy" });
  const pdfKoreksi = auditor.getByRole("link", {
    name: "Buka PDF koreksi dan sorotan",
  });
  await expect(pdfKoreksi).toHaveCount(0);
  const awal = await request.get((await pdfAwal.getAttribute("href")) ?? "");
  expect(awal.ok()).toBe(true);
  expect(awal.headers()["content-type"]).toBe("application/pdf");
  expect((await PDFDocument.load(await awal.body())).getPageCount()).toBe(1);

  await auditor.getByRole("button", { name: "Periksa laporan" }).click();
  const koreksi = await request.get(
    (await pdfKoreksi.getAttribute("href")) ?? "",
  );
  expect(koreksi.ok()).toBe(true);
  expect((await PDFDocument.load(await koreksi.body())).getPageCount()).toBe(2);
  await expect(auditor.getByRole("status")).toContainText("5 temuan");
  await auditor.getByText("Indikasi transaksi ganda", { exact: true }).click();
  await expect(auditor.getByText("T02, T03", { exact: true })).toBeVisible();
  await auditor
    .getByText("Total laporan berbeda dari buku transaksi", { exact: true })
    .click();
  await expect(auditor.getByText("Rp7.000.000", { exact: true })).toBeVisible();
  await auditor.getByText(/Lihat data laporan contoh/).click();
  const barisBukti = auditor.getByRole("row", { name: /T05.*Belum ada/ });
  await expect(barisBukti).toHaveAttribute("data-sorot", "true");
  await expect(barisBukti).toContainText("A04");
  await expect(auditor.getByRole("row", { name: /T08/ })).toHaveAttribute(
    "data-sorot",
    "false",
  );

  await auditor.getByLabel("Laporan contoh").selectOption("september");
  await expect(pdfKoreksi).toHaveCount(0);
  await auditor.getByRole("button", { name: "Periksa laporan" }).click();
  await expect(auditor.getByRole("status")).toContainText(
    "Tidak ditemukan kejanggalan",
  );
  await expect(auditor.getByText("Indikasi transaksi ganda")).toHaveCount(0);
});
