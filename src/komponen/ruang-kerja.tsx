"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from "react";
import { brand } from "@/config/brand";
import { paket, type TahunBuku, tahunData } from "@/fitur/contoh-s0";
import { daftarMenu } from "@/lib/menu";
import { PenyediaDetail, useDetail } from "./detail";
import { Ikon } from "./ikon";

function usePilihan() {
  const [tahun, setTahun] = useState<TahunBuku>(2024),
    [indeks, setIndeks] = useState(0);
  const [hemat, setHemat] = useState(paket[0].efisiensi),
    [tekan, setTekan] = useState(false);
  function pilihPaket(i: number) {
    setIndeks(i);
    setHemat(paket[i].efisiensi);
  }
  return {
    tahun,
    setTahun,
    data: tahunData[tahun],
    indeks,
    pilihPaket,
    hemat,
    setHemat,
    tekan,
    setTekan,
  };
}
const Konteks = createContext<ReturnType<typeof usePilihan> | null>(null);
export function useRuang() {
  const nilai = useContext(Konteks);
  if (!nilai) throw new Error("Ruang kerja belum tersedia.");
  return nilai;
}
function Shell({ children }: { children: ReactNode }) {
  const pilihan = usePilihan(),
    path = usePathname(),
    detail = useDetail();
  const [terbuka, setTerbuka] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const modul = daftarMenu.find((m) => path === `/demo/${m.slug}`);
  function tutupMenu() {
    setTerbuka(false);
    menuRef.current?.focus();
  }
  function menuItem(m: (typeof daftarMenu)[number]) {
    return (
      <Link
        key={m.slug}
        aria-current={modul === m ? "page" : undefined}
        href={`/demo/${m.slug}`}
        onClick={() => setTerbuka(false)}
      >
        <Ikon nama={m.ikon} />
        {m.nama}
      </Link>
    );
  }
  return (
    <Konteks.Provider value={pilihan}>
      <div className={terbuka ? "navopen" : ""}>
        <a className="skip" href="#utama">
          Ke isi utama
        </a>
        <aside
          id="sidebar"
          aria-label="Navigasi ruang kerja"
          onKeyDown={(e) => {
            if (e.key === "Escape") tutupMenu();
          }}
        >
          <Link
            href="/demo/ringkasan"
            className="brand"
            onClick={() => setTerbuka(false)}
          >
            <Image
              src={brand.logo}
              alt="Lambang UGM"
              width={41}
              height={43}
              unoptimized
            />
            <span>
              {brand.nama}
              <small>{brand.institusi}</small>
            </span>
          </Link>
          <nav aria-label="Menu utama">
            <small>RUANG PIMPINAN</small>
            {daftarMenu.slice(0, 3).map(menuItem)}
            <small>DATA &amp; ANALISIS</small>
            {daftarMenu.slice(3).map(menuItem)}
          </nav>
          <div className="sidefoot">
            <button
              type="button"
              onClick={() =>
                detail({
                  judul: "Panduan dasbor",
                  isi: (
                    <p>
                      Pilih tahun buku, lalu buka angka untuk memeriksa rumus
                      dan sumbernya. Di simulator, pilih paket dan uji perubahan
                      efisiensi untuk melihat hasil kedua mode peluncuran.
                    </p>
                  ),
                })
              }
            >
              <Ikon nama="question" />
              Panduan dasbor
            </button>
            <div className="profile">
              <b className="avatar">PR</b>
              <span>
                Pimpinan Universitas<small>Akses demonstrasi</small>
              </span>
            </div>
          </div>
        </aside>
        {terbuka && (
          <button
            type="button"
            id="shade"
            aria-label="Tutup navigasi"
            onClick={tutupMenu}
          />
        )}
        <div id="workspace">
          <header className="top">
            <div className="crumb">
              <button
                ref={menuRef}
                id="menu"
                type="button"
                aria-label="Buka navigasi"
                aria-controls="sidebar"
                aria-expanded={terbuka}
                onClick={() => {
                  setTerbuka(!terbuka);
                  if (!terbuka)
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLAnchorElement>(
                          "#sidebar nav a[aria-current]",
                        )
                        ?.focus(),
                    );
                }}
              >
                <Ikon nama="list" />
              </button>
              <Image
                className="mobilebrand"
                src={brand.logo}
                alt="UGM"
                width={23}
                height={24}
                unoptimized
              />
              <Ikon nama="house" />
              <span>Ruang kerja</span>
              <Ikon nama="caret-right" />
              <strong>{modul?.nama}</strong>
            </div>
            <span className="prototype">
              <b />
              {brand.pita}
            </span>
          </header>
          <main id="utama" tabIndex={-1}>
            {children}
          </main>
          <footer>
            {brand.institusi} · {brand.nama}
          </footer>
        </div>
      </div>
    </Konteks.Provider>
  );
}
export function RuangKerja({ children }: { children: ReactNode }) {
  return (
    <PenyediaDetail>
      <Shell>{children}</Shell>
    </PenyediaDetail>
  );
}
export function Kepala({
  judul,
  teks,
  children,
  pilihTahun = true,
}: {
  judul: string;
  teks: string;
  children?: ReactNode;
  pilihTahun?: boolean;
}) {
  const { tahun, setTahun } = useRuang();
  return (
    <div className="head">
      <div>
        <h1>{judul}</h1>
        <p className="sub">{teks}</p>
      </div>
      <div className="actions">
        {pilihTahun && (
          <label className="yearbox">
            <Ikon nama="calendar-blank" />
            <select
              aria-label="Tahun buku"
              value={tahun}
              onChange={(e) => setTahun(Number(e.target.value) as TahunBuku)}
            >
              <option value={2024}>Tahun 2024</option>
              <option value={2023}>Tahun 2023</option>
            </select>
            <Ikon nama="caret-down" />
          </label>
        )}
        {children}
      </div>
    </div>
  );
}
