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
  const mahasiswa = page.getByRole("button", { name: /^Mahasiswa Aktif UGM/ });
  await mahasiswa.click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByText("60.103 mahasiswa", { exact: true }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: /Laporan Kinerja UGM 2025/ }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "Cara angka ini dihitung" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByLabel("Tahun buku").selectOption("2023");
  await expect(mahasiswa).toContainText("60.103");
  await expect(mahasiswa).toContainText("Desember 2025");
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
test("navigasi seluler dan alur efisiensi ke perencanaan UKT", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo/ringkasan");
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  await page
    .getByRole("link", { name: "Anggaran & Belanja", exact: true })
    .click();
  await page.getByLabel(/Asumsi penghematan/).fill("7");
  await page
    .getByRole("button", { name: "Terapkan ke perencanaan UKT" })
    .click();
  await expect(page).toHaveURL(/\/demo\/perencanaan-ukt$/);
  await expect(page.getByRole("slider")).toHaveValue("7");
  const proyeksi = page.getByRole("region", { name: "Proyeksi per tahun" });
  await proyeksi
    .getByRole("combobox", { name: "Tahun proyeksi" })
    .selectOption("2027");
  const defisit = proyeksi.getByRole("button", {
    name: /^Defisit tanpa opsi 2027/,
  });
  const awal = (await defisit.textContent()) ?? "";
  await page.getByRole("checkbox").check();
  await expect(defisit).not.toHaveText(awal);
  await page.getByRole("link", { name: "Lihat opsi pendanaan" }).click();
  await expect(page).toHaveURL(/#opsi-penutup-ukt$/);
  await expect(
    proyeksi.getByRole("heading", { name: /Opsi penutup defisit/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/demo/paket");
  await expect(page.getByRole("link", { name: "Uji paket" })).toHaveCount(5);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("menu operasional, filter snapshot, dan tautan UKT lama", async ({
  page,
}) => {
  await page.goto("/demo/ringkasan");
  const nav = page.getByRole("navigation", { name: "Menu utama" });
  await expect(nav.getByRole("link")).toHaveCount(9);
  await expect(nav).not.toContainText(/simulator/i);
  await nav.getByRole("link", { name: "Keuangan", exact: true }).click();
  await expect(
    nav.getByRole("link", { name: "Keuangan", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("combobox", { name: "Tahun buku" }).selectOption("2024");
  await page
    .getByRole("combobox", { name: "Kelompokkan menurut" })
    .selectOption("kategori");
  await page.getByRole("button", { name: "Terapkan filter" }).click();
  await expect(page).toHaveURL(/tahun=2024/);
  await page
    .getByRole("row", { name: /^Kontrak dan kerja sama/ })
    .getByRole("button", { name: /^Pendapatan/ })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByText("Rp905.823.894.461", { exact: true }),
  ).toBeVisible();
  await expect(dialog.getByText(/^keuangan-/)).toBeVisible();
  await page.keyboard.press("Escape");

  await nav.getByRole("link", { name: "Anggaran & Belanja" }).click();
  await expect(
    page.getByRole("columnheader", { name: "Serapan" }),
  ).toBeVisible();
  await expect(
    page.getByRole("row", { name: /^Barang dan jasa/ }),
  ).toBeVisible();
  await nav.getByRole("link", { name: "Akademik & Kemahasiswaan" }).click();
  await page.getByRole("link", { name: "Lihat rincian snapshot" }).click();
  await page.getByRole("combobox", { name: "Jenjang" }).selectOption("S1");
  await page
    .getByRole("combobox", { name: "Jalur masuk" })
    .selectOption("SNBP");
  await page.getByRole("button", { name: "Terapkan filter" }).click();
  await expect(
    page.getByText(/TA 2025\/2026 · Semua unit · S1 · SNBP/),
  ).toBeVisible();
  await expect(page.getByRole("rowheader").first()).toContainText(" · S1 · ");
  await nav.getByRole("link", { name: "Riset & Kemitraan" }).click();
  await expect(
    page.getByRole("columnheader", { name: "Kontrak dan kerja sama" }),
  ).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Hibah" })).toBeVisible();

  await page.goto("/demo/simulator");
  await expect(page).toHaveURL(/\/demo\/perencanaan-ukt$/);
  await expect(
    page.getByRole("heading", { name: "Perencanaan UKT Rp0" }),
  ).toBeVisible();
});

test("akademik menampilkan jumlah resmi dan rincian per jenjang", async ({
  page,
}) => {
  await page.goto("/demo/akademik");
  const resmi = page.getByRole("region", { name: "Mahasiswa aktif UGM" });
  await expect(
    resmi.getByText("Seluruh universitas · Desember 2025"),
  ).toBeVisible();
  await expect(resmi.getByText("Resmi", { exact: true })).toBeVisible();
  await expect(
    resmi.getByRole("row", { name: /^Sarjana \(S1\)/ }),
  ).toContainText("35.259");
  const jumlah = await resmi.getByRole("cell").allTextContents();
  expect(jumlah).toHaveLength(8);
  expect(
    jumlah.reduce(
      (total, nilai) => total + Number(nilai.replaceAll(".", "")),
      0,
    ),
  ).toBe(60_103);

  await resmi
    .getByRole("button", { name: /^Total mahasiswa aktif UGM/ })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByText("60.103 mahasiswa", { exact: true }),
  ).toBeVisible();
  await expect(dialog.getByRole("link")).toHaveAttribute(
    "href",
    /ppid\.ugm\.ac\.id.*LAPKIN-UGM-2025-FINAL-PPID\.pdf#page=22$/,
  );
  await page.keyboard.press("Escape");
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    audit.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    ),
  ).toEqual([]);
});
