"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import { diBidang } from "@/fitur/peta-kampus/gambar";
import type { Titik } from "@/fitur/peta-kampus/lokasi";
import { type JenisUkt, rentangUkt, type SebaranUnit } from "./sebaran";

const palet = {
  reguler: { atas: "#578fcb", depan: "#306399", sisi: "#20517e" },
  lain: { atas: "#e8bb52", depan: "#b68226", sisi: "#926417" },
} as const;
const jarakUnit = 39;
const jarakTarif = 22;
const tarifTerakhir = rentangUkt.length - 1;
const puncak = 118;
const sumbuX = 0.31;
const sumbuY = 0.6;
const geserX = 0.73;

export type PilihanSebaran = {
  unitId: string;
  rentang: number;
  jenis?: JenisUkt;
};
type Bidang = { titik: Titik[]; sasaran: PilihanSebaran };

function bentuk(
  ctx: CanvasRenderingContext2D,
  titik: Titik[],
  warna: string,
  garis?: string,
) {
  ctx.beginPath();
  ctx.moveTo(...titik[0]);
  for (const p of titik.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
  ctx.fillStyle = warna;
  ctx.fill();
  if (garis) {
    ctx.strokeStyle = garis;
    ctx.stroke();
  }
}

function gambar(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  unit: SebaranUnit[],
  jenis: readonly JenisUkt[],
  maksimum: number,
  gerak: number,
  aktif: PilihanSebaran,
  sorot: PilihanSebaran | null,
) {
  const panjang = unit.length * jarakUnit;
  const dalam = rentangUkt.length * jarakTarif;
  let minimumY = 0;
  for (const [i, u] of unit.entries()) {
    for (const [r, sel] of u.sel.entries()) {
      for (const j of jenis) {
        const x = i * jarakUnit + (j === "reguler" ? 4 : 22);
        const y = (tarifTerakhir - r) * jarakTarif + 4;
        minimumY = Math.min(
          minimumY,
          x * sumbuX + y * sumbuY - tinggiBalok(sel[j], maksimum),
        );
      }
    }
  }
  const tinggiDasar = panjang * sumbuX + dalam * sumbuY;
  const tinggiBatas = tinggiDasar - minimumY;
  const skala = Math.min(
    (w - 60) / (panjang + dalam * geserX + 12),
    (h - 65) / (tinggiBatas + 8),
  );
  const lebarPeta = (panjang + dalam * geserX) * skala;
  const asalX = (w - lebarPeta) / 2 + dalam * geserX * skala;
  const asalY = (h - tinggiBatas * skala) / 2 - minimumY * skala + 1;
  const p = (x: number, y: number, z = 0): Titik => [
    asalX + (x - geserX * y) * skala,
    asalY + (x * sumbuX + y * sumbuY - z) * skala,
  ];
  const bidang = (
    x: number,
    y: number,
    dx: number,
    dy: number,
    z = 0,
  ): Titik[] => [
    p(x, y, z),
    p(x + dx, y, z),
    p(x + dx, y + dy, z),
    p(x, y + dy, z),
  ];
  const hit: Bidang[] = [];
  ctx.clearRect(0, 0, w, h);
  ctx.lineJoin = "round";
  ctx.lineWidth = 0.75;
  ctx.save();
  ctx.shadowColor = "#24486a23";
  ctx.shadowOffsetY = 7;
  ctx.shadowBlur = 18;
  bentuk(ctx, bidang(-2, -2, panjang + 4, dalam + 4, -6), "#9fb6cf");
  ctx.restore();
  bentuk(ctx, bidang(-2, -2, panjang + 4, dalam + 4), "#d5e0eb");

  const pilar: {
    x: number;
    y: number;
    tinggi: number;
    jenis: JenisUkt;
    sasaran: PilihanSebaran;
  }[] = [];
  for (const [x, u] of unit.entries()) {
    for (const [r, s] of u.sel.entries()) {
      // Rentang Rp0 di tepi depan, nominal yang lebih tinggi menuju belakang.
      const y = (tarifTerakhir - r) * jarakTarif;
      const lokasi = x * jarakUnit;
      const sel = bidang(lokasi + 1, y + 1, jarakUnit - 2, jarakTarif - 2);
      const terpilih = aktif.unitId === u.id && aktif.rentang === r;
      const menyala = sorot?.unitId === u.id && sorot.rentang === r;
      bentuk(
        ctx,
        sel,
        terpilih || menyala ? "#cbd9eb" : x % 2 ? "#f0f4f8" : "#e8eef5",
        terpilih ? "#497ca8" : undefined,
      );
      if (u.ada)
        hit.push({ titik: sel, sasaran: { unitId: u.id, rentang: r } });
      for (const j of jenis) {
        if (s[j] <= 0) continue;
        pilar.push({
          x: lokasi + (j === "reguler" ? 4 : 22),
          y: y + 4,
          tinggi: tinggiBalok(s[j], maksimum) * gerak,
          jenis: j,
          sasaran: { unitId: u.id, rentang: r, jenis: j },
        });
      }
    }
  }
  pilar.sort((a, b) => (a.x - b.x) * sumbuX + (a.y - b.y) * sumbuY);
  for (const b of pilar) {
    const bawah = bidang(b.x, b.y, 13, 13);
    const atas = bidang(b.x, b.y, 13, 13, b.tinggi);
    const depan = [bawah[2], bawah[3], atas[3], atas[2]];
    const sisi = [bawah[1], bawah[2], atas[2], atas[1]];
    const c = palet[b.jenis];
    const dipilih = [aktif, sorot].some(
      (a) =>
        a?.unitId === b.sasaran.unitId &&
        a.rentang === b.sasaran.rentang &&
        (!a.jenis || a.jenis === b.jenis),
    );
    bentuk(ctx, depan, c.depan);
    bentuk(ctx, sisi, c.sisi);
    bentuk(ctx, atas, c.atas, dipilih ? "#142f47" : "#f8fafaaa");
    for (const titik of [depan, sisi, atas])
      hit.push({ titik, sasaran: b.sasaran });
  }

  ctx.textBaseline = "middle";
  ctx.fillStyle = "#38526b";
  ctx.font = `600 ${Math.min(11, Math.max(9, 10 * skala))}px "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  const labelRingkas = jarakUnit * skala < 19;
  for (const [i, u] of unit.entries()) {
    if (labelRingkas && i % 2 !== 0 && i !== unit.length - 1) continue;
    const [x, y] = p(i * jarakUnit + jarakUnit / 2, dalam + 5);
    ctx.save();
    ctx.translate(x, y + 6);
    ctx.rotate(Math.atan(sumbuX));
    ctx.fillText(
      u.kode,
      0,
      0,
      Math.max(7, jarakUnit * skala * (labelRingkas ? 1.55 : 1) - 1),
    );
    ctx.restore();
  }
  ctx.textAlign = "right";
  for (const [i, r] of rentangUkt.entries()) {
    if (jarakTarif * sumbuY * skala < 9 && i % 2 !== 0) continue;
    const [x, y] = p(-5, (tarifTerakhir - i + 0.5) * jarakTarif);
    ctx.fillText(r.kecil, x, y);
  }
  return hit.reverse();
}

function tinggiBalok(nilai: number, maksimum: number) {
  return nilai > 0 ? 2 + (nilai * puncak) / maksimum : 0;
}

export function KanvasSebaran({
  unit,
  jenis,
  maksimum,
  aktif,
  pilih,
}: {
  unit: SebaranUnit[];
  jenis: readonly JenisUkt[];
  maksimum: number;
  aktif: PilihanSebaran;
  pilih: (pilihan: PilihanSebaran) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sasaran = useRef<Bidang[]>([]);
  const nilaiAktif = useRef(aktif);
  const nilaiSorot = useRef<PilihanSebaran | null>(null);
  const jadwalkan = useRef(() => {});
  const [tersedia, setTersedia] = useState(true);

  useEffect(() => {
    nilaiAktif.current = aktif;
    jadwalkan.current();
  }, [aktif]);

  useEffect(() => {
    const elemen = canvas.current;
    const ctx = elemen?.getContext("2d");
    if (!elemen || !ctx) {
      setTersedia(false);
      return;
    }
    let frame = 0;
    let mulai: number | undefined;
    const gerakMinimum = matchMedia("(prefers-reduced-motion: reduce)");
    nilaiSorot.current = null;

    function jadwal() {
      if (!frame) frame = requestAnimationFrame(lukis);
    }
    function lukis(waktu: number) {
      frame = 0;
      if (!elemen || !ctx) return;
      const w = elemen.clientWidth;
      const h = elemen.clientHeight;
      if (w <= 60 || h <= 56) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const lebar = Math.round(w * dpr);
      const tinggi = Math.round(h * dpr);
      if (elemen.width !== lebar || elemen.height !== tinggi) {
        elemen.width = lebar;
        elemen.height = tinggi;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mulai ??= waktu;
      const maju = gerakMinimum.matches
        ? 1
        : Math.min(1, (waktu - mulai) / 480);
      sasaran.current = gambar(
        ctx,
        w,
        h,
        unit,
        jenis,
        maksimum,
        1 - (1 - maju) ** 3,
        nilaiAktif.current,
        nilaiSorot.current,
      );
      if (maju < 1) jadwal();
    }

    const pengamat = new ResizeObserver(jadwal);
    pengamat.observe(elemen);
    jadwalkan.current = jadwal;
    jadwal();
    return () => {
      pengamat.disconnect();
      cancelAnimationFrame(frame);
      jadwalkan.current = () => {};
    };
  }, [jenis, maksimum, unit]);

  function diPeta(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return (
      sasaran.current.find(({ titik }) =>
        diBidang([e.clientX - rect.left, e.clientY - rect.top], titik),
      )?.sasaran ?? null
    );
  }

  return (
    <>
      <canvas
        ref={canvas}
        role="img"
        aria-label="Peta sebaran UKT 3D per fakultas. Tinggi balok menunjukkan jumlah mahasiswa. Matriks 2D menyediakan pilihan dengan keyboard."
        onPointerMove={(e) => {
          const berikut = diPeta(e);
          if (berikut === nilaiSorot.current) return;
          nilaiSorot.current = berikut;
          e.currentTarget.style.cursor = berikut ? "pointer" : "";
          jadwalkan.current();
        }}
        onPointerLeave={() => {
          nilaiSorot.current = null;
          jadwalkan.current();
        }}
        onPointerUp={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          const kena = diPeta(e);
          if (kena) pilih(kena);
        }}
      />
      {!tersedia && <p>Gunakan matriks 2D untuk melihat sebaran UKT.</p>}
    </>
  );
}
