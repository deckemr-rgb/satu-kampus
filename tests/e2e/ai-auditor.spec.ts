import { expect, test } from "@playwright/test";

test("AI Auditor menelusuri bukti dan memeriksa laporan pembanding", async ({
  page,
}) => {
  await page.goto("/demo/keuangan");
  const auditor = page.getByRole("region", { name: "AI Auditor" });
  await auditor.getByRole("button", { name: "Periksa laporan" }).click();
  await expect(auditor.getByRole("status")).toContainText("5 temuan");
  await auditor.getByText("Indikasi transaksi ganda", { exact: true }).click();
  await expect(auditor.getByText("T02, T03", { exact: true })).toBeVisible();
  await auditor
    .getByText("Total laporan berbeda dari buku transaksi", { exact: true })
    .click();
  await expect(auditor.getByText("Rp7.000.000", { exact: true })).toBeVisible();
  await auditor.getByText(/Lihat data laporan contoh/).click();
  await expect(
    auditor.getByRole("row", { name: /T05.*Belum ada/ }),
  ).toBeVisible();

  await auditor.getByLabel("Laporan contoh").selectOption("september");
  await auditor.getByRole("button", { name: "Periksa laporan" }).click();
  await expect(auditor.getByRole("status")).toContainText(
    "Tidak ditemukan kejanggalan",
  );
  await expect(auditor.getByText("Indikasi transaksi ganda")).toHaveCount(0);
});
