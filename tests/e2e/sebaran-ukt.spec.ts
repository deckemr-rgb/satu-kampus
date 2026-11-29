import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("peta UKT menautkan filter, matriks, rincian, dan snapshot", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demo/perencanaan-ukt");
  const peta = page.getByRole("region", { name: "Sebaran UKT per fakultas" });
  const unit = peta.getByRole("combobox", { name: "Fakultas atau sekolah" });
  const tahun = peta.getByRole("combobox", { name: "Tahun akademik" });
  const rincian = peta.getByRole("complementary", { name: "Rincian sel UKT" });
  const kelompok = peta.getByRole("group", { name: "Kelompok UKT" });
  const matriks = peta.getByRole("table", { name: "Matriks UKT 2D" });

  await expect(
    peta.getByRole("img", { name: /^Peta sebaran UKT 3D/ }),
  ).toBeVisible();
  await expect(unit.getByRole("option")).toHaveCount(21);
  await expect(tahun).toHaveValue("2025/2026");
  await unit.selectOption("geografi");
  await expect(matriks.getByRole("columnheader")).toHaveCount(2);
  await matriks
    .getByRole("button", { name: /^Fakultas Geografi, Rp0\./ })
    .click();
  await expect(
    rincian.getByRole("heading", { name: "Fakultas Geografi" }),
  ).toBeVisible();
  await expect(rincian.getByText("Rp0 per semester")).toBeVisible();
  await expect(
    rincian.getByRole("button", { name: /^S1 Reguler, / }),
  ).toBeVisible();
  await expect(
    rincian.getByRole("button", { name: /^Non-S1 Reguler, / }),
  ).toBeVisible();

  await kelompok
    .getByRole("button", { name: "Non-S1 Reguler", exact: true })
    .click();
  await expect(
    rincian.getByRole("button", { name: /^S1 Reguler, / }),
  ).toHaveCount(0);
  await tahun.selectOption("2024/2025");
  await rincian.getByRole("button", { name: /^Non-S1 Reguler, / }).click();
  await expect(
    page.getByRole("dialog").getByText(/TA 2024\/2025 · akademik-/),
  ).toBeVisible();
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const audit = await new AxeBuilder({ page })
    .include("#sebaran-ukt")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    audit.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    ),
  ).toEqual([]);
});
