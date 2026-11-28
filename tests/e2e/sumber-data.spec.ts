import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("sumber data menampilkan konektor, snapshot aktif, dan kalibrasi", async ({
  page,
  baseURL,
}) => {
  const galat: string[] = [];
  const luar: string[] = [];
  page.on("pageerror", (e) => galat.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") galat.push(m.text());
  });
  await page.route("**/*", (r) => {
    if (new URL(r.request().url()).origin !== baseURL) {
      luar.push(r.request().url());
      return r.abort();
    }
    return r.continue();
  });

  await page.goto("/demo/sumber-data");
  await expect(
    page.getByText("Prototipe riset — bukan sistem resmi UGM"),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Sumber data", level: 1 }),
  ).toBeVisible();

  const konektor = page.getByRole("region", {
    name: "Konektor dan snapshot aktif",
  });
  for (const domain of ["Akademik", "Keuangan"]) {
    const baris = konektor.getByRole("row", { name: new RegExp(`^${domain}`) });
    await expect(baris).toContainText("Dummy");
    await expect(baris).toContainText(
      new RegExp(`${domain.toLowerCase()}-[0-9a-f]{12}`),
    );
    await expect(baris).toContainText("Simulasi");
  }

  const kalibrasi = page.getByRole("region", {
    name: /Kalibrasi snapshot aktif/,
  });
  await kalibrasi
    .getByRole("button", {
      name: /^Pendapatan 2024, agregasi bulanan \(resmi\)/,
    })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Rp3.463.213.969.077")).toBeVisible();
  await expect(dialog.getByText("Resmi", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("link")).toHaveAttribute(
    "href",
    /ppid\.ugm\.ac\.id/,
  );
  await page.keyboard.press("Escape");

  await kalibrasi
    .getByRole("button", { name: /^SPP\+UKT 2024 dari mahasiswa × tarif,/ })
    .click();
  await expect(dialog.getByText("Simulasi", { exact: true })).toBeVisible();
  await expect(dialog.getByText(/akademik-[0-9a-f]{12}/)).toBeVisible();
  await page.keyboard.press("Escape");

  await expect(
    page.getByRole("region", { name: "Riwayat snapshot" }).getByRole("row"),
  ).toHaveCount(3);

  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    axe.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    ),
  ).toEqual([]);
  expect(galat).toEqual([]);
  expect(luar).toEqual([]);
});
