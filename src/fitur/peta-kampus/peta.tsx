"use client";

import {
  ArrowUp,
  Focus,
  Minus,
  Plus,
  RotateCcw,
  RotateCcwSquare,
  RotateCw,
  ScanLine,
} from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  type BidangKlik,
  buatProyeksi,
  diBidang,
  dunia,
  type Kamera,
  kameraAwal,
  lukis,
} from "./gambar";
import { type Lokasi, lokasi, type Titik } from "./lokasi";

const bidangKamera = ["sudut", "miring", "zoom", "x", "z"] as const;
const pilihanPosisi: Titik[] = [
  [0, 0],
  [0, -18],
  [8, 20],
  [-23, -12],
  [26, -12],
  [-23, 15],
  [26, 15],
  [0, -36],
  [0, 37],
];
const batas = (nilai: number, bawah: number, atas: number) =>
  Math.min(atas, Math.max(bawah, nilai));

export function PetaTigaDimensi({
  aktif,
  pilih,
}: {
  aktif: Lokasi;
  pilih: (l: Lokasi) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const kompas = useRef<HTMLSpanElement>(null);
  const pin = useRef(new Map<string, HTMLButtonElement>());
  const gambarUlang = useRef(() => {});
  const target = useRef({ ...kameraAwal });
  const sekarang = useRef({ ...kameraAwal, zoom: 0.91 });
  const hit = useRef<BidangKlik[]>([]);
  const sorot = useRef<string | null>(null);
  const aktifId = useRef(aktif.id);
  const angkat = useRef(0);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    pindah: boolean;
  } | null>(null);
  const [datar, setDatar] = useState(false);
  const [berfokus, setBerfokus] = useState(false);
  const [kaca, setKaca] = useState(false);

  useEffect(() => {
    aktifId.current = aktif.id;
    angkat.current = 0;
    if (berfokus) {
      [target.current.x, target.current.z] = dunia(aktif.titik);
    }
    gambarUlang.current();
  }, [aktif, berfokus]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) {
      setKaca(true);
      return;
    }
    const preferensi = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let terakhir = 0;

    function gambar(waktu: number) {
      raf = 0;
      if (!el || !ctx) return;
      const { clientWidth: w, clientHeight: h } = el;
      if (w <= 20 || h <= 66) return;
      const piksel = Math.min(window.devicePixelRatio || 1, 2);
      if (
        el.width !== Math.round(w * piksel) ||
        el.height !== Math.round(h * piksel)
      ) {
        el.width = Math.round(w * piksel);
        el.height = Math.round(h * piksel);
      }
      const langkah = preferensi.matches
        ? 1
        : 1 - 0.77 ** (batas(waktu - terakhir, 12, 40) / 16);
      terakhir = waktu;
      let lanjut = false;
      for (const k of bidangKamera) {
        const beda = target.current[k] - sekarang.current[k];
        const stop = Math.abs(beda) < (k === "x" || k === "z" ? 0.07 : 0.001);
        sekarang.current[k] += beda * (stop ? 1 : langkah);
        lanjut ||= !stop;
      }
      const perluAngkat = target.current.miring === 0 ? 0 : 9;
      const beda = perluAngkat - angkat.current;
      angkat.current += beda * (Math.abs(beda) < 0.1 ? 1 : langkah);
      ctx.setTransform(piksel, 0, 0, piksel, 0, 0);
      hit.current = lukis(
        ctx,
        w,
        h,
        sekarang.current,
        aktifId.current,
        sorot.current,
        angkat.current,
      );

      const proyeksi = buatProyeksi(w, h, sekarang.current);
      const kotakPin: {
        kiri: number;
        kanan: number;
        atas: number;
        bawah: number;
      }[] = [];
      const urutan = [
        ...lokasi.filter((l) => l.id === aktifId.current),
        ...lokasi.filter((l) => l.id !== aktifId.current),
      ];
      for (const l of urutan) {
        const tombol = pin.current.get(l.id);
        if (!tombol) continue;
        const [x, y] = proyeksi(
          ...dunia(l.titik),
          l.ukuran[2] + 8 + (l.id === aktifId.current ? angkat.current : 0),
        );
        const masihTerlihat = x > 12 && x < w - 12 && y > 29 && y < h - 8;
        tombol.style.visibility = masihTerlihat ? "visible" : "hidden";
        if (!masihTerlihat) continue;
        const lebarPin = tombol.offsetWidth;
        const tinggiPin = tombol.offsetHeight;
        const ini = ([dx, dy]: Titik) => ({
          kiri: x + dx - lebarPin / 2,
          kanan: x + dx + lebarPin / 2,
          atas: y + dy - tinggiPin,
          bawah: y + dy,
        });
        const kandidat =
          pilihanPosisi.find((offset) => {
            const a = ini(offset);
            return (
              a.kiri > 5 &&
              a.kanan < w - 5 &&
              a.atas > 4 &&
              a.bawah < h - 5 &&
              !kotakPin.some(
                (b) =>
                  a.kiri - 2 < b.kanan &&
                  a.kanan + 2 > b.kiri &&
                  a.atas - 2 < b.bawah &&
                  a.bawah + 2 > b.atas,
              )
            );
          }) ?? pilihanPosisi[0];
        kotakPin.push(ini(kandidat));
        const [dx, dy] = kandidat;
        tombol.style.transform = `translate3d(${x + dx}px, ${y + dy}px, 0) translate(-50%, -100%)`;
        if (dx || dy) {
          ctx.beginPath();
          ctx.moveTo(x, y + 3);
          ctx.lineTo(x + dx, y + dy - tinggiPin / 2);
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = "#36597391";
          ctx.stroke();
        }
      }
      if (kompas.current) {
        const [pusatX, pusatY] = proyeksi(0, 0);
        const [utaraX, utaraY] = proyeksi(0, -20);
        kompas.current.style.transform = `rotate(${Math.atan2(utaraX - pusatX, pusatY - utaraY)}rad)`;
      }
      if (lanjut || Math.abs(beda) >= 0.1) jadwal();
    }

    function jadwal() {
      if (!raf) raf = requestAnimationFrame(gambar);
    }
    gambarUlang.current = jadwal;
    const observer = new ResizeObserver(jadwal);
    observer.observe(el);
    preferensi.addEventListener("change", jadwal);
    jadwal();
    return () => {
      observer.disconnect();
      preferensi.removeEventListener("change", jadwal);
      cancelAnimationFrame(raf);
      gambarUlang.current = () => {};
    };
  }, []);

  function perbarui(pengaturan: Partial<Kamera>) {
    Object.assign(target.current, pengaturan);
    gambarUlang.current();
  }

  function putar(arah: number) {
    setDatar(false);
    perbarui({
      sudut: target.current.sudut + (arah * Math.PI) / 9,
      miring: kameraAwal.miring,
    });
  }

  function fokus() {
    setBerfokus(!berfokus);
    const [x, z] = berfokus ? [0, 0] : dunia(aktif.titik);
    perbarui({ x, z, zoom: berfokus ? 1 : 1.78 });
  }

  function posisi(e: PointerEvent<HTMLCanvasElement>): Titik {
    const kotak = e.currentTarget.getBoundingClientRect();
    return [e.clientX - kotak.left, e.clientY - kotak.top];
  }

  function sentuh(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      pindah: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function geser(e: PointerEvent<HTMLCanvasElement>) {
    const d = drag.current;
    if (d?.id === e.pointerId) {
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.pindah && Math.hypot(dx, dy) < 5) return;
      d.pindah = true;
      d.x = e.clientX;
      d.y = e.clientY;
      setDatar(false);
      perbarui({
        sudut: target.current.sudut + dx * 0.008,
        miring: batas((target.current.miring || 0.66) + dy * 0.004, 0.43, 1.19),
      });
    } else {
      const xy = posisi(e);
      const id = hit.current.find((b) => diBidang(xy, b.bidang))?.id ?? null;
      if (id !== sorot.current) {
        sorot.current = id;
        e.currentTarget.style.cursor = id ? "pointer" : "grab";
        gambarUlang.current();
      }
    }
  }

  function lepas(e: PointerEvent<HTMLCanvasElement>) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    if (d.pindah) return;
    const xy = posisi(e);
    const kena = hit.current.find((b) => diBidang(xy, b.bidang));
    const gedung = lokasi.find((l) => l.id === kena?.id);
    if (gedung) pilih(gedung);
  }

  return (
    <div className={`peta-kanvas${berfokus ? " peta-fokus" : ""}`}>
      <canvas
        ref={canvas}
        role="img"
        aria-label="Model 3D Bulaksumur. Lokasi dapat dipilih melalui penanda gedung atau direktori."
        onPointerDown={sentuh}
        onPointerMove={geser}
        onPointerUp={lepas}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          sorot.current = null;
          gambarUlang.current();
        }}
      />
      {kaca && (
        <p className="peta-pengganti">
          Peta visual tidak tersedia. Pilih lokasi dari direktori.
        </p>
      )}
      {!kaca &&
        lokasi.map((l) => (
          <button
            className="peta-pin"
            data-aktif={aktif.id === l.id}
            data-pusat={l.jenis === "Rektorat"}
            key={l.id}
            ref={(el) => {
              if (el) pin.current.set(l.id, el);
              else pin.current.delete(l.id);
            }}
            style={{ "--warna-gedung": l.warna } as CSSProperties}
            type="button"
            title={l.nama}
            aria-label={`Pilih ${l.nama} di peta`}
            aria-pressed={aktif.id === l.id}
            onClick={() => pilih(l)}
          >
            {l.singkat}
          </button>
        ))}
      <div className="peta-kompas" aria-hidden="true">
        <span ref={kompas}>
          <ArrowUp size={22} strokeWidth={1.8} />
        </span>
        <b>U</b>
      </div>
      <fieldset className="peta-alat" aria-label="Kontrol kamera">
        <button
          type="button"
          aria-label={datar ? "Tampilan 3D" : "Tampilan atas"}
          onClick={() => {
            setDatar(!datar);
            perbarui({
              miring: datar ? kameraAwal.miring : 0,
              sudut: datar ? kameraAwal.sudut : 0,
              zoom: datar ? 1 : 0.82,
            });
          }}
        >
          <ScanLine size={16} />
          <span>{datar ? "3D" : "Atas"}</span>
        </button>
        <button type="button" aria-label="Putar kiri" onClick={() => putar(-1)}>
          <RotateCcw size={16} />
        </button>
        <button type="button" aria-label="Putar kanan" onClick={() => putar(1)}>
          <RotateCw size={16} />
        </button>
        <button
          type="button"
          aria-label="Perbesar peta"
          onClick={() =>
            perbarui({ zoom: batas(target.current.zoom + 0.23, 0.7, 2.6) })
          }
        >
          <Plus size={17} />
        </button>
        <button
          type="button"
          aria-label="Perkecil peta"
          onClick={() =>
            perbarui({ zoom: batas(target.current.zoom - 0.23, 0.7, 2.6) })
          }
        >
          <Minus size={17} />
        </button>
        <button
          type="button"
          aria-label="Fokus gedung"
          aria-pressed={berfokus}
          onClick={fokus}
        >
          <Focus size={17} />
        </button>
        <button
          type="button"
          aria-label="Setel ulang kamera"
          onClick={() => {
            setDatar(false);
            setBerfokus(false);
            perbarui(kameraAwal);
          }}
        >
          <RotateCcwSquare size={16} />
        </button>
      </fieldset>
      <span className="peta-petunjuk">Geser untuk memutar</span>
    </div>
  );
}
