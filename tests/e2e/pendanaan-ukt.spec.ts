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

test("surplus subsidi silang tampil bersama alokasi operasi dan target tambahan", async ({
  page,
}) => {
  await page.goto("/demo/perencanaan-ukt");
  const keputusan = page.getByRole("region", {
    name: /Kelayakan subsidi silang.*2030/,
  });
  await expect(
    keputusan.getByText("Bisa dilaksanakan", { exact: true }),
  ).toBeVisible();
  await expect(
    keputusan.getByRole("row", { name: /Kebutuhan UKT Rp0/ }),
  ).toContainText("Rp367,7 M");
  await expect(
    keputusan.getByRole("row", { name: /Kelompok subsidi silang Non/ }),
  ).toContainText("Rp745,5 M");
  await expect(
    keputusan.getByRole("row", { name: /Surplus subsidi silang/ }),
  ).toContainText("Rp377,8 M");
  await expect(
    keputusan.getByRole("row", { name: /Dialokasikan untuk operasional/ }),
  ).toContainText("Rp377,8 M");
  await keputusan.getByRole("link", { name: /opsi tambahan/ }).click();
  await expect(page).toHaveURL(/#opsi-operasional-ukt$/);
  const opsi = page.getByRole("region", {
    name: /Opsi tambahan untuk defisit operasional.*2030/,
  });
  await expect(opsi.getByRole("article")).toHaveCount(3);
  await expect(
    opsi.getByRole("button", { name: /Target tambahan untuk impas/ }),
  ).toContainText("Rp167 M");
  await expect(
    opsi.getByRole("article").filter({ hasText: "Gabungkan keduanya" }),
  ).toContainText("Rp83,5 M");

  await page
    .getByRole("combobox", { name: "Tahun proyeksi" })
    .selectOption("2027");
  await expect(opsi).toHaveCount(0);
  await expect(
    page.getByRole("region", { name: /Kelayakan subsidi silang.*2027/ }),
  ).toContainText("Surplus operasional setelah paket aktif");
});
