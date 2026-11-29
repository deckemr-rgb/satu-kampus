import { expect, test } from "@playwright/test";
import {
  buatProyeksi,
  dunia,
  kameraAwal,
} from "../../src/fitur/peta-kampus/gambar";
import { lokasi } from "../../src/fitur/peta-kampus/lokasi";

test("peta interaktif membuka gedung, data fakultas dan kinerja rektorat", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demo/ringkasan");
  await page.getByRole("link", { name: "Peta Kampus 3D" }).click();
  const gedung = page.getByRole("combobox", { name: "Pilih gedung kampus" });
  const detail = page.locator(".peta-detail");
  await expect(gedung.locator("option")).toHaveCount(21);
  expect(new Set(lokasi.map((l) => l.warna)).size).toBe(21);
  await expect(detail.getByText("60.103", { exact: true })).toBeVisible();
  await detail.getByRole("button", { name: "KPI kampus", exact: true }).click();
  await detail.getByRole("button", { name: /^IKU 2:/ }).click();
  await expect(detail.getByText("27,78%", { exact: true })).toBeVisible();
  await detail.getByRole("button", { name: "KPI direktorat" }).click();
  await detail
    .getByRole("combobox", { name: "Direktorat" })
    .selectOption("dit-aset");
  await expect(
    detail.getByText("Serapan anggaran", { exact: true }),
  ).toBeVisible();

  const canvas = page.getByRole("img", { name: /^Model 3D Bulaksumur/ });
  const vis = await canvas.boundingBox();
  const teknik = lokasi.find((l) => l.id === "teknik");
  if (!vis || !teknik)
    throw new Error("Model atau titik Teknik tidak tersedia.");
  const [x, y] = buatProyeksi(
    vis.width,
    vis.height,
    kameraAwal,
  )(...dunia(teknik.titik), teknik.ukuran[2] / 2);
  await canvas.click({ position: { x, y } });
  await expect(
    detail.getByRole("heading", { name: "Fakultas Teknik" }),
  ).toBeVisible();
  await gedung.selectOption("geografi");
  await expect(detail.getByText("1.602", { exact: true })).toBeVisible();
  await detail.getByRole("button", { name: /^S2, 181 mahasiswa/ }).click();
  await expect(
    detail.getByText("181 mahasiswa", { exact: true }),
  ).toBeVisible();
  await detail.getByRole("button", { name: "Kurikulum" }).click();
  await expect(
    detail.getByRole("link", { name: /Panduan Akademik Sarjana 2025/ }),
  ).toBeVisible();
  await detail.getByRole("button", { name: "Keuangan", exact: true }).click();
  await detail.getByRole("button", { name: /^Jul,/ }).click();
  await expect(detail.getByText(/Jul 2025/)).toBeVisible();
  await detail.getByRole("button", { name: "UKT", exact: true }).click();
  await detail
    .getByRole("combobox", { name: "Program studi" })
    .selectOption("Geografi Lingkungan");
  await expect(detail.getByText("Rp10.000.000", { exact: true })).toBeVisible();
  await expect(
    detail.getByText("UKT per semester · TA 2026/2027"),
  ).toBeVisible();
  await detail.getByRole("button", { name: "Snapshot akademik" }).click();
  await expect(
    detail.getByText("UKT per semester · TA 2025/2026"),
  ).toBeVisible();
  await detail.getByRole("button", { name: "Rencana dekan" }).click();
  await detail.getByText("Promosi pascasarjana terjadwal").click();
  await expect(
    detail.getByText(/memperluas jangkauan kepada calon mahasiswa/),
  ).toBeVisible();
  await detail.getByRole("button", { name: "Permohonan fakultas" }).click();
  await expect(detail.getByText("Contoh", { exact: true })).toBeVisible();
  await detail.getByRole("button", { name: "KPI tahunan" }).click();
  await expect(
    detail.getByText("Target 2025 · realisasi s.d. triwulan II", {
      exact: true,
    }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Tampilan atas" }).click();
  await expect(page.getByRole("button", { name: "Tampilan 3D" })).toBeVisible();
  await page.getByRole("button", { name: "Fokus gedung" }).click();
  await expect(
    page.getByRole("button", { name: "Fokus gedung" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Setel ulang kamera" }).click();
  await expect(
    page.getByRole("button", { name: "Tampilan atas" }),
  ).toBeVisible();
  const pin = page.getByRole("button", {
    name: "Pilih Fakultas Geografi di peta",
  });
  const sebelum = await pin.evaluate((p) => p.style.transform);
  await page.getByRole("button", { name: "Putar kanan" }).click();
  await expect
    .poll(() => pin.evaluate((p) => p.style.transform))
    .not.toBe(sebelum);
});

test("ponsel memilih gedung melalui direktori dan dapat kembali ke peta", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demo/peta-kampus");
  await page.locator(".peta-direktori > summary").click();
  await page.getByRole("searchbox", { name: "Cari gedung" }).fill("Filsafat");
  await page
    .getByRole("button", { name: "Fakultas Filsafat", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Fakultas Filsafat" }),
  ).toBeFocused();
  await expect(page.getByText("828", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Kembali ke peta" }).click();
  await expect(page).toHaveURL(/#denah-kampus-kartu$/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
