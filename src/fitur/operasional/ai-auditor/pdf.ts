import { PDFDocument, type PDFPage, rgb, StandardFonts } from "pdf-lib";
import { rupiah } from "@/lib/format";
import { type LaporanAudit, namaPos, periksaLaporan } from "./pemeriksaan";

const ukuran: [number, number] = [595.28, 841.89];
const kiri = 40;
const kanan = 555;
const lebar = kanan - kiri;
const biru = rgb(0.08, 0.21, 0.31);
const redup = rgb(0.31, 0.38, 0.44);
const pucat = rgb(0.94, 0.96, 0.97);
const kuning = rgb(1, 0.94, 0.72);
const aksen = rgb(0.8, 0.53, 0.09);

export async function buatPdfAudit(
  laporan: LaporanAudit,
  denganKoreksi: boolean,
) {
  const dokumen = await PDFDocument.create();
  const biasa = await dokumen.embedFont(StandardFonts.Helvetica);
  const tebal = await dokumen.embedFont(StandardFonts.HelveticaBold);
  const hasil = denganKoreksi ? periksaLaporan(laporan) : null;
  const temuanTotal = hasil?.temuan.find(({ id }) => id === "rekonsiliasi");
  const jumlahHalaman = hasil ? 2 : 1;

  dokumen.setTitle(
    `${laporan.nama} | ${hasil ? "Koreksi AI Auditor" : "Laporan contoh"}`,
  );
  dokumen.setSubject("Laporan belanja simulasi Satu Kampus");

  function teks(
    halaman: PDFPage,
    isi: string,
    x: number,
    y: number,
    opsi: {
      ukuran?: number;
      tebal?: boolean;
      redup?: boolean;
      maxWidth?: number;
    } = {},
  ) {
    halaman.drawText(isi, {
      x,
      y,
      size: opsi.ukuran ?? 10,
      font: opsi.tebal ? tebal : biasa,
      color: opsi.redup ? redup : biru,
      maxWidth: opsi.maxWidth,
      lineHeight: 14,
    });
  }

  function halaman(judul: string, nomor: number) {
    const page = dokumen.addPage(ukuran);
    page.drawRectangle({ x: kiri, y: 775, width: 22, height: 4, color: aksen });
    teks(page, "SATU KAMPUS  /  KEUANGAN", kiri + 32, 774, {
      tebal: true,
      ukuran: 10,
    });
    teks(page, judul, kiri, 732, { tebal: true, ukuran: 25 });
    teks(
      page,
      `${laporan.periode}  |  ${hasil ? "TINJAUAN AI AUDITOR" : "LAPORAN DUMMY"}`,
      kiri,
      708,
      { redup: true },
    );
    page.drawLine({
      start: { x: kiri, y: 47 },
      end: { x: kanan, y: 47 },
      thickness: 0.6,
      color: redup,
    });
    teks(page, "Data fiktif untuk demonstrasi Satu Kampus", kiri, 30, {
      ukuran: 9,
      redup: true,
    });
    teks(page, `${nomor} / ${jumlahHalaman}`, kanan - 24, 30, {
      ukuran: 9,
      redup: true,
    });
    return page;
  }

  const utama = halaman("Laporan belanja bulanan", 1);
  const kartu = hasil
    ? [
        {
          label: "TOTAL DALAM LAPORAN",
          angka: rupiah(laporan.totalDilaporkan),
          sorot: Boolean(temuanTotal),
        },
        {
          label: "TOTAL BUKU TRANSAKSI",
          angka: rupiah(hasil.totalBuku),
          sorot: false,
        },
        {
          label: "SELISIH REKONSILIASI",
          angka: rupiah(temuanTotal?.selisih ?? 0),
          sorot: Boolean(temuanTotal),
        },
      ]
    : [
        {
          label: "TOTAL DALAM LAPORAN",
          angka: rupiah(laporan.totalDilaporkan),
          sorot: false,
        },
        {
          label: "JUMLAH TRANSAKSI",
          angka: String(laporan.transaksi.length),
          sorot: false,
        },
      ];
  const lebarKartu = (lebar - 8 * (kartu.length - 1)) / kartu.length;
  kartu.forEach(({ label, angka, sorot }, i) => {
    const x = kiri + i * (lebarKartu + 8);
    utama.drawRectangle({
      x,
      y: 628,
      width: lebarKartu,
      height: 54,
      color: sorot ? kuning : pucat,
    });
    teks(
      utama,
      sorot ? `${label} / ${temuanTotal?.kode}` : label,
      x + 10,
      662,
      { ukuran: 8, tebal: true },
    );
    teks(utama, angka, x + 10, 642, { ukuran: 15, tebal: true });
  });

  teks(utama, "Buku transaksi", kiri, 600, { ukuran: 15, tebal: true });
  if (hasil?.temuan.length) {
    teks(
      utama,
      "Warna kuning menandai bagian terkait temuan. Kode merujuk ke catatan di halaman 2.",
      kiri,
      580,
      { ukuran: 9, redup: true },
    );
  }
  const kolom = hasil
    ? ([
        [48, "ID"],
        [78, "Transaksi"],
        [272, "Dokumen"],
        [334, "Bukti"],
        [395, "Nominal"],
        [480, "Catatan"],
      ] as const)
    : ([
        [48, "ID"],
        [78, "Transaksi"],
        [272, "Dokumen"],
        [355, "Bukti"],
        [447, "Nominal"],
      ] as const);
  utama.drawRectangle({
    x: kiri,
    y: 539,
    width: lebar,
    height: 24,
    color: pucat,
  });
  for (const [x, judul] of kolom)
    teks(utama, judul, x, 547, { tebal: true, ukuran: 9 });
  laporan.transaksi.forEach((baris, i) => {
    const y = 539 - (i + 1) * 32;
    const kode =
      hasil?.temuan
        .filter((item) => item.baris.includes(baris.id))
        .map((item) => item.kode) ?? [];
    if (kode.length) {
      utama.drawRectangle({
        x: kiri,
        y,
        width: lebar,
        height: 31,
        color: kuning,
      });
      utama.drawRectangle({ x: kiri, y, width: 3, height: 31, color: aksen });
    }
    utama.drawLine({
      start: { x: kiri, y },
      end: { x: kanan, y },
      thickness: 0.5,
      color: pucat,
    });
    teks(utama, baris.id, 48, y + 16, {
      ukuran: 9,
      tebal: Boolean(kode.length),
    });
    teks(utama, baris.uraian, 78, y + 18, { ukuran: 9 });
    teks(utama, namaPos[baris.pos], 78, y + 7, { ukuran: 8, redup: true });
    teks(utama, baris.dokumen || "-", 272, y + 16, { ukuran: 9 });
    teks(
      utama,
      baris.adaBukti ? "Terlampir" : "Belum ada",
      hasil ? 334 : 355,
      y + 16,
      { ukuran: 9 },
    );
    teks(utama, rupiah(baris.nilai), hasil ? 395 : 447, y + 16, { ukuran: 9 });
    if (kode.length)
      teks(utama, kode.join(", "), 480, y + 16, { ukuran: 8, tebal: true });
  });
  const bawahTabel = 539 - laporan.transaksi.length * 32;
  teks(utama, "Pagu periode berjalan", kiri, bawahTabel - 30, {
    ukuran: 13,
    tebal: true,
  });
  Object.entries(laporan.anggaran).forEach(([pos, anggaran], i) => {
    teks(
      utama,
      `${namaPos[pos as keyof typeof namaPos]}  ${rupiah(anggaran)}`,
      kiri,
      bawahTabel - 49 - i * 15,
    );
  });
  teks(
    utama,
    "Realisasi perjalanan dinas tiga bulan sebelumnya",
    kiri,
    bawahTabel - 105,
    { tebal: true },
  );
  teks(
    utama,
    laporan.riwayatPerjalanan.map(rupiah).join("  /  "),
    kiri,
    bawahTabel - 121,
  );

  if (hasil) {
    const catatan = halaman("Koreksi dan tindak lanjut", 2);
    teks(
      catatan,
      hasil.temuan.length
        ? `${hasil.temuan.length} temuan pemeriksaan. Tindak lanjut memerlukan verifikasi dokumen.`
        : "Tidak ditemukan kejanggalan pada aturan yang diperiksa.",
      kiri,
      672,
    );
    hasil.temuan.forEach((item, i) => {
      const y = 639 - i * 108;
      catatan.drawLine({
        start: { x: kiri, y: y + 8 },
        end: { x: kanan, y: y + 8 },
        thickness: 0.6,
        color: redup,
      });
      teks(catatan, `${item.kode}   ${item.judul}`, kiri, y - 9, {
        ukuran: 12,
        tebal: true,
      });
      teks(
        catatan,
        `Prioritas ${item.prioritas}  /  ${item.baris.length ? `Baris ${item.baris.join(", ")}` : "Rekap total laporan"}`,
        kiri,
        y - 25,
        { ukuran: 9, redup: true },
      );
      teks(catatan, item.bukti, kiri, y - 42, { ukuran: 9, maxWidth: lebar });
      teks(catatan, `Koreksi: ${item.tindakLanjut}`, kiri, y - 73, {
        ukuran: 9,
        maxWidth: lebar,
      });
    });
  }

  return dokumen.save();
}
