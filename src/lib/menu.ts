export const rute = {
  ringkasan: "/demo/ringkasan",
  peta: "/demo/peta-kampus",
  keuangan: "/demo/keuangan",
  belanja: "/demo/operasional",
  akademik: "/demo/akademik",
  riset: "/demo/riset-kemitraan",
  ukt: "/demo/perencanaan-ukt",
  paket: "/demo/paket",
  sumber: "/demo/sumber-data",
} as const;

export const modul = {
  ringkasan: { href: rute.ringkasan, nama: "Ringkasan", ikon: "squares-four" },
  peta: { href: rute.peta, nama: "Peta Kampus 3D", ikon: "house" },
  keuangan: { href: rute.keuangan, nama: "Keuangan", ikon: "wallet" },
  belanja: {
    href: rute.belanja,
    nama: "Anggaran & Belanja",
    ikon: "chart-bar",
  },
  akademik: {
    href: rute.akademik,
    nama: "Akademik & Kemahasiswaan",
    ikon: "graduation-cap",
  },
  riset: { href: rute.riset, nama: "Riset & Kemitraan", ikon: "circles-three" },
  ukt: {
    href: rute.ukt,
    nama: "Perencanaan UKT Rp0",
    ikon: "sliders-horizontal",
  },
  paket: { href: rute.paket, nama: "Paket kebijakan", ikon: "stack" },
  sumber: { href: rute.sumber, nama: "Sumber data", ikon: "database" },
} as const;

export const kelompokMenu = [
  {
    nama: "Operasional kampus",
    menu: [
      modul.ringkasan,
      modul.peta,
      modul.keuangan,
      modul.belanja,
      modul.akademik,
      modul.riset,
    ],
  },
  { nama: "Perencanaan kebijakan", menu: [modul.ukt, modul.paket] },
  { nama: "Pengelolaan data", menu: [modul.sumber] },
] as const;
