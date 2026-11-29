import { type Lokasi, lokasi, type Titik } from "./lokasi";

export type Kamera = {
  sudut: number;
  miring: number;
  zoom: number;
  x: number;
  z: number;
};
export const kameraAwal: Kamera = {
  sudut: -0.32,
  miring: 0.93,
  zoom: 1,
  x: 0,
  z: 0,
};
type Titik3 = readonly [x: number, z: number, tinggi: number];
type Proyeksi = (x: number, z: number, tinggi?: number) => Titik;
type Bangunan = {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  warna: string;
  id?: string;
  atap?: boolean;
};
export type BidangKlik = { id: string; bidang: Titik[] };
export const dunia = ([x, y]: Titik): Titik => [
  (x - 750) * 0.78,
  (y - 590) * 0.88,
];
const alas: Titik[] = [
  [-500, -416],
  [495, -416],
  [495, 443],
  [-500, 443],
];

const jalanUtama: Titik[][] = [
  [
    [144, 145],
    [305, 174],
    [440, 210],
    [566, 272],
    [748, 343],
    [941, 405],
    [1120, 420],
    [1370, 515],
  ],
  [
    [829, 132],
    [744, 346],
    [674, 535],
    [607, 726],
    [565, 1064],
  ],
  [
    [442, 1065],
    [569, 1064],
    [726, 1071],
    [857, 1090],
    [987, 1114],
  ],
  [
    [479, 210],
    [464, 280],
    [436, 382],
    [417, 455],
    [382, 574],
    [350, 696],
    [303, 874],
    [281, 990],
  ],
  [
    [941, 405],
    [909, 510],
    [868, 632],
    [840, 698],
    [910, 740],
    [920, 778],
    [854, 920],
    [856, 1090],
  ],
  [
    [349, 695],
    [492, 739],
    [641, 785],
    [783, 832],
    [919, 778],
    [1035, 804],
  ],
  [
    [642, 692],
    [779, 723],
    [918, 775],
    [992, 544],
    [1120, 420],
  ],
];
const jalanKecil: Titik[][] = [
  [
    [155, 367],
    [228, 387],
    [290, 389],
    [388, 416],
    [455, 446],
    [528, 451],
    [674, 493],
    [800, 523],
    [957, 550],
  ],
  [
    [450, 270],
    [367, 236],
    [293, 211],
    [235, 207],
    [203, 266],
    [173, 310],
    [155, 367],
  ],
  [
    [336, 304],
    [385, 324],
    [434, 377],
    [469, 387],
    [529, 409],
  ],
  [
    [578, 280],
    [546, 363],
    [518, 445],
    [490, 532],
    [459, 619],
    [412, 742],
  ],
  [
    [381, 606],
    [471, 638],
    [611, 684],
  ],
  [
    [694, 527],
    [664, 628],
    [632, 719],
  ],
  [
    [793, 471],
    [769, 556],
    [747, 641],
    [727, 720],
  ],
  [
    [703, 547],
    [749, 561],
    [891, 605],
    [960, 628],
  ],
  [
    [991, 550],
    [1087, 529],
    [1153, 529],
    [1225, 561],
    [1310, 603],
  ],
  [
    [1370, 515],
    [1327, 651],
    [1271, 692],
    [1158, 662],
    [1080, 648],
    [1065, 775],
  ],
  [
    [946, 408],
    [1023, 366],
    [1095, 375],
    [1200, 400],
    [1320, 441],
  ],
  [
    [714, 806],
    [685, 933],
    [667, 1051],
  ],
  [
    [801, 838],
    [770, 935],
    [777, 1025],
    [667, 1051],
    [622, 1039],
  ],
  [
    [306, 866],
    [379, 888],
    [460, 898],
    [529, 924],
    [623, 951],
    [684, 934],
  ],
  [
    [347, 741],
    [414, 758],
    [501, 797],
    [584, 818],
  ],
  [
    [387, 772],
    [361, 838],
    [335, 960],
    [316, 1012],
  ],
  [
    [481, 808],
    [458, 876],
    [412, 1000],
    [382, 1068],
  ],
];
const sungai: Titik[][] = [
  [
    [168, 121],
    [189, 177],
    [205, 226],
    [199, 273],
    [128, 324],
    [143, 400],
    [210, 458],
    [236, 500],
    [204, 576],
    [147, 622],
    [130, 736],
    [127, 829],
    [137, 888],
    [202, 936],
    [223, 1032],
    [257, 1116],
  ],
  [
    [1117, 119],
    [1102, 220],
    [1082, 307],
    [1057, 364],
    [1002, 404],
    [1006, 490],
    [1012, 541],
    [1004, 637],
    [979, 705],
    [952, 765],
    [949, 856],
    [932, 923],
    [889, 1014],
    [858, 1124],
  ],
];
const hijau: Titik[][] = [
  [
    [551, 285],
    [574, 294],
    [540, 447],
    [480, 467],
    [460, 449],
    [515, 360],
  ],
  [
    [756, 358],
    [848, 384],
    [825, 445],
    [731, 418],
  ],
  [
    [650, 704],
    [720, 723],
    [694, 788],
    [627, 768],
  ],
  [
    [1016, 620],
    [1068, 599],
    [1090, 646],
    [1043, 748],
    [1002, 716],
  ],
  [
    [1150, 556],
    [1193, 573],
    [1194, 649],
    [1150, 662],
    [1121, 640],
    [1122, 580],
  ],
  [
    [1336, 371],
    [1389, 395],
    [1362, 478],
    [1325, 462],
  ],
  [
    [950, 758],
    [990, 691],
    [1028, 726],
    [996, 798],
  ],
];
const penyerta: [Titik, number, number, number][] = [
  [[703, 648], 60, 33, 19],
  [[729, 583], 33, 24, 16],
  [[1110, 624], 28, 17, 11],
  [[577, 885], 61, 78, 18],
  [[320, 503], 66, 47, 25],
  [[898, 887], 32, 22, 16],
  [[650, 940], 29, 41, 12],
  [[973, 582], 22, 18, 9],
  [[282, 233], 35, 28, 16],
  [[382, 250], 44, 29, 19],
  [[390, 360], 33, 34, 17],
  [[653, 220], 54, 25, 22],
  [[715, 275], 44, 22, 19],
  [[642, 179], 48, 18, 14],
  [[323, 908], 43, 24, 11],
  [[394, 973], 43, 26, 12],
  [[426, 1025], 48, 23, 16],
  [[518, 846], 32, 25, 14],
  [[458, 793], 32, 22, 11],
  [[788, 861], 42, 18, 10],
  [[785, 924], 32, 20, 11],
  [[942, 994], 40, 23, 11],
  [[1050, 436], 27, 19, 9],
  [[1138, 452], 28, 23, 13],
  [[1288, 586], 38, 29, 12],
  [[337, 581], 59, 28, 18],
];

function campur(hex: string, tujuan: number, bagian: number) {
  const rgb = Number.parseInt(hex.slice(1), 16);
  return `rgb(${[16, 8, 0]
    .map((s) => Math.round(((rgb >> s) & 255) * (1 - bagian) + tujuan * bagian))
    .join(",")})`;
}

export function buatProyeksi(
  lebar: number,
  tinggi: number,
  kamera: Kamera,
): Proyeksi {
  const cos = Math.cos(kamera.sudut);
  const sin = Math.sin(kamera.sudut);
  const bidang = Math.cos(kamera.miring);
  const naik = Math.sin(kamera.miring);
  const skala =
    Math.min((lebar - 20) / 1080, (tinggi - 66) / 710) * kamera.zoom;
  return (x, z, h = 0) => {
    const a = x - kamera.x;
    const b = z - kamera.z;
    return [
      lebar / 2 + (a * cos - b * sin) * skala,
      tinggi * 0.51 + ((a * sin + b * cos) * bidang - h * naik) * skala,
    ];
  };
}

function bentuk(
  ctx: CanvasRenderingContext2D,
  titik: Titik[],
  warna: string,
  garis?: string,
  tebal = 1,
) {
  ctx.beginPath();
  for (const [i, [x, y]] of titik.entries()) {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = warna;
  ctx.fill();
  if (garis) {
    ctx.strokeStyle = garis;
    ctx.lineWidth = tebal;
    ctx.stroke();
  }
}

function jalur(
  ctx: CanvasRenderingContext2D,
  titik: Titik[],
  warna: string,
  tebal: number,
) {
  ctx.beginPath();
  for (const [i, [x, y]] of titik.entries()) {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = warna;
  ctx.lineWidth = tebal;
  ctx.stroke();
}

function kotak(x: number, z: number, w: number, d: number): Titik[] {
  return [
    [x - w / 2, z - d / 2],
    [x + w / 2, z - d / 2],
    [x + w / 2, z + d / 2],
    [x - w / 2, z + d / 2],
  ];
}

function massa(l: Lokasi): Bangunan[] {
  const [x, z] = dunia(l.titik);
  const [w, d, h] = l.ukuran;
  const utama = { id: l.id, warna: l.warna, x, z, w, d, h, atap: true };
  if (l.jenis === "Rektorat")
    return [
      { ...utama, x: x - 28, w: 20, d: 31, h: 16 },
      { ...utama, x: x + 29, w: 20, d: 31, h: 16 },
      { ...utama, w: 43, d: 34 },
      { ...utama, z: z + 20, w: 29, d: 9, h: 9, atap: false },
    ];
  return [
    {
      ...utama,
      id: undefined,
      x: x - w * 0.6,
      z: z - d * 0.7,
      w: w * 0.47,
      d: d * 0.65,
      h: h * 0.55,
      warna: "#b4c0cc",
      atap: false,
    },
    utama,
  ];
}

const blok: Bangunan[] = [
  ...penyerta.map(([t, w, d, h]) => {
    const [x, z] = dunia(t);
    return { x, z, w, d, h, warna: "#a9b8c9", atap: true };
  }),
  ...lokasi.flatMap(massa),
];

const pohon = hijau.flatMap((zona, i) => {
  const [a, b] = zona.map(dunia);
  return Array.from({ length: 10 }, (_, j) => {
    const t = (j + 1) / 11;
    return {
      x: a[0] * (1 - t) + b[0] * t + Math.sin(i + j * 6) * 9,
      z: a[1] * (1 - t) + b[1] * t + 6 + (j % 3) * 4,
      r: 2.3 + ((j * 5 + i) % 5) / 2,
    };
  });
});

export function lukis(
  ctx: CanvasRenderingContext2D,
  lebar: number,
  tinggi: number,
  kamera: Kamera,
  aktif: string,
  sorot: string | null,
  angkat: number,
): BidangKlik[] {
  const proyeksi = buatProyeksi(lebar, tinggi, kamera);
  const datar = ([x, z]: Titik) => proyeksi(x, z);
  const lokasiDatar = (t: Titik) => datar(dunia(t));
  const ukuran = Math.hypot(
    proyeksi(1, 0)[0] - proyeksi(0, 0)[0],
    proyeksi(0, 1)[0] - proyeksi(0, 0)[0],
  );
  const depth = (x: number, z: number) =>
    x * Math.sin(kamera.sudut) + z * Math.cos(kamera.sudut);
  const hasil: BidangKlik[] = [];
  ctx.clearRect(0, 0, lebar, tinggi);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.save();
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 16;
  ctx.shadowColor = "#364e6733";
  bentuk(
    ctx,
    alas.map(([x, z]) => proyeksi(x, z, -11)),
    "#b9c9d4",
  );
  ctx.restore();
  bentuk(ctx, alas.map(datar), "#eef2ed", "#d7e0de");
  ctx.save();
  ctx.clip();
  for (let x = -460; x < 490; x += 50)
    jalur(ctx, [datar([x, -416]), datar([x, 443])], "#e3eae6", 0.75);
  for (let z = -390; z < 443; z += 50)
    jalur(ctx, [datar([-500, z]), datar([495, z])], "#e3eae6", 0.75);
  for (const zona of hijau)
    bentuk(ctx, zona.map(lokasiDatar), "#cdddc5", "#b9d2b5", 0.8);
  for (const air of sungai)
    jalur(ctx, air.map(lokasiDatar), "#a4cfde", Math.max(2, 8 * ukuran));
  for (const lintasan of jalanKecil) {
    jalur(ctx, lintasan.map(lokasiDatar), "#d4dedf", 5 * ukuran);
    jalur(ctx, lintasan.map(lokasiDatar), "#fafbf9", 3.5 * ukuran);
  }
  for (const lintasan of jalanUtama) {
    jalur(ctx, lintasan.map(lokasiDatar), "#d0dcdf", 12 * ukuran);
    jalur(ctx, lintasan.map(lokasiDatar), "#fcfbf5", 9 * ukuran);
  }
  const [xO, zO] = dunia([1156, 603]);
  for (const [r, warna] of [
    [1, "#b8c7b2"],
    [0.84, "#ddecce"],
  ] as const)
    bentuk(
      ctx,
      Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12;
        return proyeksi(xO + 25 * Math.cos(a) * r, zO + 45 * Math.sin(a) * r);
      }),
      warna,
    );
  ctx.restore();

  const konten = [
    ...blok.map((b) => ({ jenis: "gedung" as const, data: b })),
    ...pohon.map((p) => ({ jenis: "pohon" as const, data: p })),
  ].sort((a, b) => depth(a.data.x, a.data.z) - depth(b.data.x, b.data.z));

  for (const item of konten) {
    if (item.jenis === "pohon") {
      const { x, z, r } = item.data;
      const [sx, sy] = proyeksi(x, z, r * 1.1);
      ctx.beginPath();
      ctx.arc(sx, sy, r * ukuran, 0, Math.PI * 2);
      ctx.fillStyle = r > 4 ? "#86a88c" : "#a6c0a2";
      ctx.fill();
      continue;
    }
    const b = item.data;
    const dipilih = b.id === aktif;
    const tinggiB = b.h + (dipilih ? angkat : 0);
    const tanah = kotak(b.x, b.z, b.w, b.d);
    const bawah = tanah.map(datar);
    const atas = tanah.map(([x, z]) => proyeksi(x, z, tinggiB));
    bentuk(
      ctx,
      tanah.map(([x, z]) => proyeksi(x + 6, z + 6)),
      "#607a902a",
    );
    if (dipilih) {
      const halo = kotak(b.x, b.z, b.w + 11, b.d + 10).map(datar);
      bentuk(ctx, halo, "#f4cd6b6e", "#d39133", 1.35);
    }
    const urutSisi = [0, 1, 2, 3].sort((i, j) => {
      const rata = (s: number) =>
        (depth(...tanah[s]) + depth(...tanah[(s + 1) % 4])) / 2;
      return rata(i) - rata(j);
    });
    for (const i of urutSisi) {
      const j = (i + 1) % 4;
      const bidang = [bawah[i], bawah[j], atas[j], atas[i]];
      bentuk(
        ctx,
        bidang,
        campur(b.warna, 255, i % 2 === 0 ? 0.46 : 0.63),
        "#ffffff54",
        0.75,
      );
      if (b.id && b.h > 12) {
        const a = tanah[i],
          d = tanah[j];
        const banyak = Math.max(
          3,
          Math.floor(Math.hypot(a[0] - d[0], a[1] - d[1]) / 7),
        );
        for (let k = 1; k < banyak; k++) {
          const t = k / banyak;
          const xx = a[0] * (1 - t) + d[0] * t;
          const zz = a[1] * (1 - t) + d[1] * t;
          jalur(
            ctx,
            [
              proyeksi(xx, zz, tinggiB * 0.22),
              proyeksi(xx, zz, tinggiB * 0.57),
            ],
            campur(b.warna, 20, 0.16),
            Math.max(0.75, 1.5 * ukuran),
          );
        }
      }
      if (b.id) hasil.push({ id: b.id, bidang });
    }
    bentuk(
      ctx,
      atas,
      campur(b.warna, 255, b.id ? 0.12 : 0.6),
      dipilih ? "#ffe09b" : "#ffffffa1",
      b.id === sorot || dipilih ? 2 : 0.8,
    );
    if (b.id) hasil.push({ id: b.id, bidang: atas });
    if (b.atap) {
      const tengah: Titik3 = [b.x, b.z, tinggiB + (b.id ? 5.5 : 3)];
      bentuk(
        ctx,
        [atas[0], atas[1], proyeksi(...tengah)],
        campur(b.warna, 255, b.id ? 0.32 : 0.71),
      );
      bentuk(
        ctx,
        [atas[1], atas[2], proyeksi(...tengah)],
        campur(b.warna, 22, b.id ? 0.18 : 0.03),
      );
    }
  }
  return hasil.reverse();
}

export function diBidang([x, y]: Titik, titik: Titik[]) {
  let masuk = false;
  for (let i = 0, j = titik.length - 1; i < titik.length; j = i++) {
    const [a, b] = titik[i];
    const [c, d] = titik[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
      masuk = !masuk;
  }
  return masuk;
}
