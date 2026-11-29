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
import { kelompokMenu, modul, rute } from "@/lib/menu";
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
  const aktif = Object.values(modul).find((m) => path === m.href);
  function tutupMenu() {
    setTerbuka(false);
    menuRef.current?.focus();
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
            href={rute.ringkasan}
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
            {kelompokMenu.map(({ nama, menu }) => (
              <div className="navgroup" key={nama}>
                <small>{nama}</small>
                {menu.map((m) => (
                  <Link
                    key={m.href}
                    aria-current={aktif === m ? "page" : undefined}
                    href={m.href}
                    onClick={() => setTerbuka(false)}
                  >
                    <Ikon nama={m.ikon} />
                    {m.nama}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="sidefoot">
            <button
              type="button"
              onClick={() =>
                detail({
                  judul: "Panduan dasbor",
                  isi: (
                    <p>
                      Gunakan filter periode dan unit pada modul operasional.
                      Pilih angka untuk memeriksa rumus dan sumbernya. Buka
                      Perencanaan UKT Rp0 untuk membandingkan dampak kebijakan.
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
              <strong>{aktif?.nama}</strong>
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
