import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("ringkasan, asal angka dan aksesibilitas", async ({ page, baseURL }) => {
  const errors: string[] = [],
    luar: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.route("**/*", (r) => {
    if (new URL(r.request().url()).origin !== baseURL) {
      luar.push(r.request().url());
      return r.abort();
    }
    return r.continue();
  });
  await page.goto("/demo");
  await expect(page).toHaveURL(/\/demo\/ringkasan$/);
  await expect(
    page.getByText("Prototipe riset — bukan sistem resmi UGM"),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Ringkasan pimpinan" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /^Celah UKT/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Rp355.200.000.000")).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "Cara angka ini dihitung" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByLabel("Tahun buku").selectOption("2023");
  await page.getByRole("button", { name: /^Surplus operasional/ }).click();
  await expect(dialog.getByText("Rp31.885.053.679")).toBeVisible();
  await expect(dialog.getByRole("link")).toHaveAttribute(
    "href",
    /ppid\.ugm\.ac\.id/,
  );
  await page.keyboard.press("Escape");
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    audit.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    ),
  ).toEqual([]);
  expect(errors).toEqual([]);
  expect(luar).toEqual([]);
});
test("navigasi seluler dan kesinambungan pilihan simulasi", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo/ringkasan");
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  await page.getByRole("link", { name: "Operasional", exact: true }).click();
  await page.getByLabel(/Asumsi penghematan/).fill("7");
  await page.getByRole("button", { name: "Terapkan ke simulator" }).click();
  await expect(page.getByRole("slider")).toHaveValue("7");
  const baris = page.locator("tbody tr").first().locator("td").nth(2);
  const awal = (await baris.textContent()) ?? "";
  await page.getByRole("checkbox").check();
  await expect(baris).not.toHaveText(awal);
  await page.getByRole("link", { name: "Bandingkan paket" }).click();
  await expect(page.getByRole("link", { name: "Uji paket" })).toHaveCount(5);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
