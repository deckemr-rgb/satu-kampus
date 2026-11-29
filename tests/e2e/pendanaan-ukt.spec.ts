import { expect, test } from "@playwright/test";

test("proyeksi tahunan UKT membandingkan kelompok, defisit, dan lima opsi", async ({
  page,
}) => {
  await page.goto("/demo/perencanaan-ukt");
  const proyeksi = page.getByRole("region", { name: "Proyeksi per tahun" });
  await expect(
    proyeksi.getByRole("heading", { name: "S1 Reguler", exact: true }),
  ).toBeVisible();
  await expect(
    proyeksi.getByRole("heading", { name: "Non-S1 Reguler + semua IUP" }),
  ).toBeVisible();
  await expect(proyeksi.getByText(/Termasuk IUP/)).toBeVisible();

  await proyeksi
    .getByRole("combobox", { name: "Tahun proyeksi" })
    .selectOption("2030");
  const opsi = proyeksi.getByRole("region", {
    name: "Opsi penutup defisit · 2030",
  });
  await expect(opsi.getByRole("article")).toHaveCount(5);
  await expect(opsi.getByText("Defisit tersisa", { exact: true })).toHaveCount(
    5,
  );
  await expect(opsi.getByRole("progressbar")).toHaveCount(5);

  const celah = proyeksi.getByRole("button", {
    name: /^Celah pembebasan UKT 2030/,
  });
  const semua = (await celah.textContent()) ?? "";
  await proyeksi
    .getByRole("combobox", { name: "Cakupan peluncuran" })
    .selectOption("angkatanBaru");
  await expect(celah).not.toHaveText(semua);

  await proyeksi
    .getByRole("button", { name: /^Total UKT Non-S1 Reguler/ })
    .click();
  const jejak = page.getByRole("dialog");
  await expect(jejak.getByText(/IPI di luar UKT tahunan/)).toBeVisible();
  await expect(jejak.getByRole("link", { name: /Sumber data/ })).toBeVisible();
});
