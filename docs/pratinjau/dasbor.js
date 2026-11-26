const $ = (s) => document.querySelector(s);
const icon = (n) => '<i data-i="' + n + '" aria-hidden="true"></i>';
const tag = (s = "Simulasi") =>
  '<span class="label ' + (s === "Resmi" ? "" : "sim") + '">' + s + "</span>";
const navs = [
  ["ringkasan", "Ringkasan", "squares-four"],
  ["simulator", "Simulator UKT Rp0", "sliders-horizontal"],
  ["paket", "Paket kebijakan", "stack"],
  ["operasional", "Operasional", "chart-bar"],
  ["sumber", "Sumber data", "database"],
];
const state = {
  year: 2024,
  jenis: "pendapatan",
  p: 0,
  efisiensi: 5,
  tekan: false,
};
const sumber =
  '<a href="' +
  laporan +
  '" target="_blank" rel="noopener">Laporan Keuangan Konsolidasian UGM 2024 ↗</a>';
function icons() {
  document
    .querySelectorAll("i[data-i]")
    .forEach((i) =>
      i.style.setProperty("--icon", "url(aset/ikon/" + i.dataset.i + ".svg)"),
    );
}
function navlink([id, nama, ic]) {
  return (
    '<a href="#' + id + '" data-nav="' + id + '">' + icon(ic) + nama + "</a>"
  );
}
$("#navUtama").innerHTML = navs.slice(0, 3).map(navlink).join("");
$("#navData").innerHTML = navs.slice(3).map(navlink).join("");
const data = () => tahunData[state.year];
const route = () =>
  navs.some((n) => n[0] === location.hash.slice(1))
    ? location.hash.slice(1)
    : "ringkasan";
function dialog(title, body) {
  $("#dialogIsi").innerHTML = "<h2>" + title + "</h2>" + body;
  $("#detail").showModal();
}
$("#detail .close").onclick = () => $("#detail").close();
$("#detail").addEventListener("click", (e) => {
  if (e.target === $("#detail")) {
    const r = e.target.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      e.target.close();
  }
});
function menu(open) {
  $("#sidebar").inert = matchMedia("(max-width:760px)").matches && !open;
  document.body.classList.toggle("navopen", open);
  $("#shade").hidden = !open;
  $("#menu").setAttribute("aria-expanded", open);
  if (open) $("#sidebar nav a").focus();
}
$("#menu").onclick = () => menu(true);
$("#shade").onclick = () => {
  menu(false);
  $("#menu").focus();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("navopen")) {
    menu(false);
    $("#menu").focus();
  }
});
$("#sidebar").addEventListener("click", (e) => {
  if (e.target.closest("a")) menu(false);
});
$("#panduan").onclick = () =>
  dialog(
    "Panduan dasbor",
    "<p>Pilih tahun buku untuk melihat ringkasan keuangan. Klik kartu angka atau kategori pendapatan untuk memeriksa rumus dan sumbernya.</p><p>Di Simulator UKT Rp0, pilih paket dan ubah efisiensi belanja. Kedua mode peluncuran ditampilkan berdampingan. Menu Paket kebijakan menampilkan konsekuensi beberapa pilihan.</p><p>Prototipe riset — bukan sistem resmi UGM.</p>",
  );
function yearSelect() {
  return (
    '<label class="yearbox">' +
    icon("calendar-blank") +
    '<select id="tahun" aria-label="Tahun buku">' +
    [2024, 2023]
      .map(
        (y) =>
          "<option " +
          (y === state.year ? "selected" : "") +
          ' value="' +
          y +
          '">Tahun ' +
          y +
          "</option>",
      )
      .join("") +
    "</select>" +
    icon("caret-down") +
    "</label>"
  );
}
function head(title, desc, action = "") {
  return (
    '<div class="head"><div><h1>' +
    title +
    '</h1><p class="sub">' +
    desc +
    '</p></div><div class="actions">' +
    yearSelect() +
    action +
    "</div></div>"
  );
}
function miniBar(index) {
  const amounts = Object.values(tahunData).map(
    (d) =>
      [celah(d), d.pendapatan - d.beban, d.kas + d.investasi, d.abadi][index],
  );
  const peak = Math.max(...amounts);
  return (
    '<span class="minibars" aria-hidden="true">' +
    amounts
      .map(
        (v, i) =>
          '<span><b style="height:' +
          Math.max(3, Math.round((v / peak) * 23)) +
          'px"></b><small>' +
          ["23", "24"][i] +
          "</small></span>",
      )
      .join("") +
    "</span>"
  );
}
function kpis(d) {
  return [
    [
      "Celah UKT Rp0",
      celah(d),
      "S1 reguler per tahun",
      "graduation-cap",
      "Simulasi",
    ],
    [
      "Surplus operasional",
      d.pendapatan - d.beban,
      "Tanpa pembatasan",
      "trend-up",
      "Resmi",
    ],
    [
      "Cadangan awal",
      d.kas + d.investasi,
      "Kas dan investasi pendek",
      "wallet",
      "Resmi",
    ],
    ["Dana abadi", d.abadi, "Saldo akhir tahun", "bank", "Resmi"],
  ]
    .map(
      ([name, val, note, ic, lab], i) =>
        '<button class="kpi ' +
        (!i ? "main" : "") +
        '" data-kpi="' +
        i +
        '" aria-label="' +
        name +
        ", " +
        miliar(val) +
        '. Cara angka ini dihitung"><span class="khead"><span class="kicon">' +
        icon(ic) +
        "</span>" +
        tag(lab) +
        '</span><span class="kname">' +
        name +
        '</span><span class="value">' +
        miliar(val).replace(" M", '<span class="unit"> M</span>') +
        '</span><span class="note">' +
        note +
        "</span>" +
        miniBar(i) +
        "</button>",
    )
    .join("");
}
function overview() {
  const d = data();
  return (
    head(
      "Ringkasan pimpinan",
      "Posisi keuangan universitas dan opsi kebijakan UKT.",
      '<a class="btn primary" href="#simulator">' +
        icon("sliders-horizontal") +
        "Buka simulator</a>",
    ) +
    '<section class="kpis" aria-label="Indikator utama">' +
    kpis(d) +
    '</section><div class="dashboardgrid"><section class="panel"><div class="rowhead"><div><h2>Tren keuangan</h2><p>Distribusi bulanan · dalam miliar rupiah</p></div><div class="seg">' +
    ["pendapatan", "beban"]
      .map(
        (n) =>
          '<button data-seri="' +
          n +
          '" aria-pressed="' +
          (state.jenis === n) +
          '">' +
          (n === "beban" ? "Beban" : "Pendapatan") +
          "</button>",
      )
      .join("") +
    '</div></div><div class="chartbody"><canvas id="tren" tabindex="0" role="img" aria-label="Tren bulanan simulasi. Gunakan panah kiri dan kanan untuk melihat nilai."></canvas><span id="tip" class="tip" hidden></span></div><div class="chartfoot"><span class="guide"><span class="dot" style="background:#d9a52c"></span>Simulasi bulanan</span><button class="plain" data-detail="tren">Cara dihitung ' +
    icon("info") +
    "</button></div></section>" +
    '<section class="panel"><div class="rowhead"><div><h2>Komposisi pendapatan</h2><p>Pendapatan tanpa pembatasan</p></div>' +
    tag("Resmi") +
    '</div><div class="donutwrap"><div class="circle"><canvas id="donut" role="img" aria-label="Komposisi pendapatan sesuai daftar kategori"></canvas><div class="center"><b>Rp' +
    fmt.format(d.pendapatan / 1e12) +
    ' T</b><small>Total pendapatan</small></div></div><div class="legend">' +
    posNama
      .map(
        (n, i) =>
          '<button data-pos="' +
          i +
          '"><span class="dot" style="background:' +
          palette[i] +
          '"></span>' +
          n +
          "<b>" +
          fmt.format((d.pos[i] / d.pendapatan) * 100) +
          "%</b></button>",
      )
      .join("") +
    '</div></div><div class="chartfoot"><span>Laporan keuangan ' +
    state.year +
    '</span><button class="plain" data-detail="total">Lihat sumber ' +
    icon("arrow-up-right") +
    "</button></div></section></div>" +
    '<div class="dashboardgrid lower"><section class="panel"><div class="rowhead"><div><h2>Paket kebijakan</h2><p>Alternatif pendanaan menuju UKT Rp0</p></div><a class="plain" href="#paket">Bandingkan ' +
    icon("arrow-right") +
    '</a></div><div class="rows">' +
    paket
      .slice(0, 3)
      .map(
        (p, i) =>
          '<a class="listrow" href="#simulator" data-paket="' +
          i +
          '"><span class="left"><span class="smicon ' +
          p.warna +
          '">' +
          icon(p.ikon) +
          "</span><span><strong>" +
          p.nama +
          "</strong><small>" +
          p.tuas +
          "</small></span></span>" +
          icon("caret-right") +
          "</a>",
      )
      .join("") +
    '</div></section><section class="panel"><div class="rowhead"><div><h2>Belanja operasional</h2><p>Realisasi per kategori</p></div>' +
    tag("Resmi") +
    '</div><div class="spend">' +
    bebanNama
      .slice(0, 3)
      .map(
        (n, i) =>
          "<div><span>" +
          n +
          "<b>" +
          miliar(d.belanja[i]) +
          '</b></span><progress aria-label="' +
          n +
          '" value="' +
          d.belanja[i] +
          '" max="' +
          d.beban +
          '"></progress></div>',
      )
      .join("") +
    '</div><a class="plain" href="#operasional">Rincian belanja ' +
    icon("arrow-right") +
    '</a></section><section class="feature"><h2>Simulator UKT Rp0</h2><p>Uji dampak kebijakan pada keuangan kampus.</p><a href="#simulator" class="btn">Susun skenario ' +
    icon("arrow-right") +
    "</a></section></div>"
  );
}
function metricDetail(i) {
  const d = data(),
    vals = [celah(d), d.pendapatan - d.beban, d.kas + d.investasi, d.abadi],
    titles = [
      "Celah UKT Rp0",
      "Surplus operasional",
      "Cadangan awal",
      "Dana abadi",
    ];
  const formulas = [
    "2 semester × ((" +
      fmt.format(d.reguler) +
      " mahasiswa − " +
      fmt.format(d.kip) +
      " penerima KIP) × " +
      rupiah(d.tarif) +
      " + " +
      fmt.format(d.kip) +
      " × " +
      rupiah(d.tarifKip) +
      ").",
    "Pendapatan tanpa pembatasan " +
      rupiah(d.pendapatan) +
      " dikurangi beban " +
      rupiah(d.beban) +
      ".",
    "Kas dan setara kas " +
      rupiah(d.kas) +
      " ditambah investasi jangka pendek " +
      rupiah(d.investasi) +
      ".",
    "Saldo dana abadi per 31 Desember " +
      state.year +
      " pada laporan posisi keuangan konsolidasian.",
  ];
  dialog(
    titles[i],
    tag(i ? "Resmi" : "Simulasi") +
      '<div class="big">' +
      rupiah(vals[i]) +
      "</div><h3>Cara angka ini dihitung</h3><p>" +
      formulas[i] +
      "</p><p>" +
      (i
        ? sumber + " · halaman PDF " + (i === 1 ? "12" : "11") + "."
        : "Asumsi contoh desain S0, S1 reguler tanpa IUP. Tarif KIP mewakili pembayaran pemerintah.") +
      "</p><p>Basis tahun " +
      state.year +
      " · snapshot desain S0.</p>",
  );
}
function panelSource(kind) {
  const d = data();
  if (kind === "tren") {
    const vals = seri(d, state.jenis);
    dialog(
      "Distribusi bulanan",
      tag() +
        "<p>Total tahunan dibagi memakai bobot contoh untuk tiap bulan. Selisih pembulatan masuk Desember. Grafik menggambarkan pola simulasi.</p><p>" +
        bulan.map((b, i) => b + " " + miliar(vals[i])).join(" · ") +
        "</p><p>Basis " +
        state.year +
        " · " +
        sumber +
        "</p>",
    );
  } else if (kind === "total")
    dialog(
      "Total pendapatan",
      tag("Resmi") +
        '<div class="big">' +
        rupiah(d.pendapatan) +
        "</div><p>Jumlah pendapatan tanpa pembatasan tahun " +
        state.year +
        ". Setiap persentase membagi nominal kategori dengan total ini.</p><p>" +
        sumber +
        " · halaman PDF 12 dan 64.</p>",
    );
  else
    dialog(
      "Asumsi simulasi",
      tag("Asumsi") +
        "<p>Basis " +
        state.year +
        " dipertahankan sepanjang proyeksi. Celah penuh sebesar " +
        rupiah(celah(d)) +
        ". Proporsi pembebasan naik merata dari tahun mulai sampai tahun penuh. Mode angkatan baru merata-ratakan empat angkatan.</p><p>Pendanaan tambahan = efisiensi barang dan jasa + overhead kontrak + donasi paket, dibatasi celah tahun itu. Surplus akhir = pendapatan − beban − celah + pendanaan terpakai. Uji tekanan mengurangi pendapatan kontrak dan dasar overhead sebesar 20%.</p><p>Cadangan awal = kas + investasi jangka pendek. Pokok dan imbal hasil dana abadi dikecualikan dari contoh desain ini. Seluruh hasil proyeksi berlabel Simulasi.</p>",
    );
}
function simulator() {
  const d = data(),
    p = paket[state.p],
    a = proyeksi(d, p, false, state.efisiensi, state.tekan),
    b = proyeksi(d, p, true, state.efisiensi, state.tekan);
  return (
    head(
      "Simulator UKT Rp0",
      "Bandingkan dampak pembebasan UKT bagi mahasiswa S1 reguler.",
      '<a class="btn primary" href="#paket">' +
        icon("scales") +
        "Bandingkan paket</a>",
    ) +
    '<section class="panel"><div class="rowhead"><h2>Asumsi skenario</h2>' +
    tag("Asumsi") +
    '</div><div class="controls"><label>Paket<select id="pilihPaket">' +
    paket
      .map(
        (p, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === state.p ? "selected" : "") +
          ">" +
          p.nama +
          "</option>",
      )
      .join("") +
    '</select></label><label>Efisiensi barang & jasa<input id="efis" type="range" min="0" max="15" step="1" value="' +
    state.efisiensi +
    '"><output id="efisOut">' +
    state.efisiensi +
    '%</output></label><label><input type="checkbox" id="tekan" ' +
    (state.tekan ? "checked" : "") +
    '> Kontrak turun 20%</label></div><button class="plain" data-detail="asumsi">Cara angka ini dihitung ' +
    icon("info") +
    "</button></section>" +
    '<section class="panel space"><div class="rowhead"><div><h2>Proyeksi per tahun</h2><p>' +
    p.nama +
    " · dalam miliar rupiah</p></div>" +
    tag() +
    '</div><div class="tablewrap"><table><thead><tr><th rowspan="2">Tahun</th><th colspan="3">Semua angkatan</th><th colspan="3">Mulai angkatan baru</th></tr><tr>' +
    [
      "Celah",
      "Surplus / defisit",
      "Cadangan",
      "Celah",
      "Surplus / defisit",
      "Cadangan",
    ]
      .map((x) => "<th>" + x + "</th>")
      .join("") +
    "</tr></thead><tbody>" +
    a
      .map(
        (v, i) =>
          "<tr><td>" +
          v.tahun +
          "</td>" +
          [v, b[i]]
            .flatMap((w) => [w.butuh, w.akhir, w.cadangan])
            .map(
              (n) =>
                '<td class="' +
                (n < 0 ? "negative" : "") +
                '">' +
                fmt.format(n / 1e9) +
                "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    '</tbody></table></div><p class="hint">Nilai negatif menunjukkan defisit atau cadangan yang habis. Rincian model tersedia pada asumsi skenario.</p></section>'
  );
}
function compare() {
  return (
    head(
      "Paket kebijakan",
      "Bandingkan kebutuhan pendanaan dan tahun defisit pada setiap paket.",
    ) +
    '<div class="compare">' +
    paket
      .map((p, i) => {
        const hasil = [false, true].map((m) => proyeksi(data(), p, m));
        return (
          '<section class="panel"><span class="smicon ' +
          p.warna +
          '">' +
          icon(p.ikon) +
          "</span><h2>" +
          p.nama +
          "</h2><p>" +
          p.tuas +
          "</p><div>" +
          tag() +
          "</div>" +
          hasil
            .map(
              (h, k) =>
                "<div><h3>" +
                (k ? "Angkatan baru" : "Semua angkatan") +
                "</h3><p>Pembebasan penuh · " +
                (h.find((v) => v.porsi === 1)?.tahun || "selepas 2031") +
                "</p><p>Tahun defisit · " +
                (h
                  .filter((v) => v.akhir < 0)
                  .map((v) => v.tahun)
                  .join(", ") || "tidak ada") +
                "</p><p>Cadangan terendah · " +
                miliar(Math.min(...h.map((v) => v.cadangan))) +
                "</p></div>",
            )
            .join("") +
          '<a class="btn" href="#simulator" data-paket="' +
          i +
          '">Uji paket ' +
          icon("arrow-right") +
          "</a></section>"
        );
      })
      .join("") +
    '</div><button class="plain hint" data-detail="asumsi">Cara angka ini dihitung ' +
    icon("info") +
    "</button>"
  );
}
function operational() {
  const d = data();
  return (
    head("Operasional", "Beban universitas menurut kategori pengeluaran.") +
    '<section class="panel"><div class="rowhead"><h2>Realisasi belanja</h2>' +
    tag("Resmi") +
    '</div><div class="tablewrap"><table><thead><tr><th>Kategori</th><th>Beban tahunan</th><th>Porsi</th></tr></thead><tbody>' +
    bebanNama
      .map(
        (n, i) =>
          "<tr><td>" +
          n +
          "</td><td>" +
          rupiah(d.belanja[i]) +
          "</td><td>" +
          fmt.format((d.belanja[i] / d.beban) * 100) +
          "%</td></tr>",
      )
      .join("") +
    "</tbody></table></div><p>Porsi = beban kategori ÷ total beban tahun " +
    state.year +
    ". " +
    sumber +
    ' · halaman PDF 12.</p></section><section class="panel space"><h2>Uji efisiensi barang dan jasa</h2><div class="controls"><label>Asumsi penghematan <input type="number" id="hemat" min="0" max="15" step="1" value="' +
    state.efisiensi +
    '">%</label><button id="kirim" class="btn primary">Terapkan ke simulator</button></div></section>'
  );
}
function sources() {
  return (
    head("Sumber data", "Asal angka dan batas penggunaan pada pratinjau.") +
    '<section class="panel"><h2>Jejak sumber</h2><ul class="sourcelist"><li>' +
    sumber +
    ' — angka konsolidasian tahun 2023 dan 2024, posisi keuangan, pendapatan dan beban.</li><li><a href="https://data.ugm.ac.id/" target="_blank" rel="noopener">Data UGM ↗</a> — jumlah mahasiswa aktif tahun akademik 2025/2026.</li><li><a href="https://ppds.fkkmk.ugm.ac.id/wp-content/uploads/sites/95/2026/04/UKT-2025.pdf" target="_blank" rel="noopener">SK Rektor 666/2025 ↗</a> — tarif profesi dan pascasarjana.</li></ul><p>Snapshot desain S0 · 26 November 2026. Angka bulanan dan model UKT menggunakan asumsi contoh lokal. Data agregat disertakan dalam pratinjau.</p></section>'
  );
}
function setupCanvas(canvas) {
  const { width, height } = canvas.getBoundingClientRect(),
    scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { ctx, width, height };
}
function drawCharts() {
  if (!$("#tren")) return;
  const d = data(),
    line = $("#tren"),
    { ctx, width: w, height: h } = setupCanvas(line),
    vals = seri(d, state.jenis).map((n) => n / 1e9);
  const l = 28,
    r = 12,
    t = 14,
    b = h - 23,
    max = Math.ceil(Math.max(...vals) / 100) * 100,
    x = (i) => l + (i * (w - l - r)) / 11,
    y = (v) => b - (v / max) * (b - t);
  ctx.font = "10px Segoe UI";
  ctx.fillStyle = "#647887";
  ctx.strokeStyle = "#e5eaee";
  ctx.lineWidth = 1;
  for (let k = 0; k <= 4; k++) {
    const v = (max * k) / 4;
    ctx.fillText(fmt.format(v), 0, y(v) + 3);
    ctx.beginPath();
    ctx.setLineDash([3, 4]);
    ctx.moveTo(l, y(v));
    ctx.lineTo(w - r, y(v));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.textAlign = "center";
  bulan.forEach((n, i) => {
    if (w > 350 || i % 2 === 0 || i === 11) ctx.fillText(n, x(i), h - 4);
  });
  function path() {
    ctx.beginPath();
    ctx.moveTo(x(0), y(vals[0]));
    for (let i = 1; i < 12; i++) {
      const mid = (x(i - 1) + x(i)) / 2;
      ctx.bezierCurveTo(mid, y(vals[i - 1]), mid, y(vals[i]), x(i), y(vals[i]));
    }
  }
  path();
  ctx.lineTo(x(11), b);
  ctx.lineTo(x(0), b);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, t, 0, b);
  grad.addColorStop(0, "#efc35975");
  grad.addColorStop(1, "#efc35909");
  ctx.fillStyle = grad;
  ctx.fill();
  path();
  ctx.strokeStyle = "#c99a29";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  let active = 7;
  function show(i) {
    active = i;
    const tip = $("#tip");
    tip.textContent = bulan[i] + " · " + miliar(Math.round(vals[i] * 1e9));
    tip.hidden = false;
    tip.style.left =
      Math.min(w - tip.offsetWidth, Math.max(0, x(i) - tip.offsetWidth / 2)) +
      "px";
    tip.style.top = Math.max(-6, y(vals[i]) - 30) + "px";
  }
  line.onpointermove = (e) =>
    show(
      Math.max(
        0,
        Math.min(11, Math.round(((e.offsetX - l) / (w - l - r)) * 11)),
      ),
    );
  line.onpointerleave = line.onblur = () => ($("#tip").hidden = true);
  line.onfocus = () => show(active);
  line.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      show(
        Math.max(0, Math.min(11, active + (e.key === "ArrowLeft" ? -1 : 1))),
      );
    }
  };
  const chart = setupCanvas($("#donut")),
    c = chart.ctx,
    cx = chart.width / 2,
    cy = chart.height / 2,
    rad = Math.min(cx, cy) * 0.82;
  let a = -Math.PI / 2;
  d.pos.forEach((val, i) => {
    const next = a + (2 * Math.PI * val) / d.pendapatan;
    c.strokeStyle = palette[i];
    c.lineWidth = rad * 0.35;
    c.beginPath();
    c.arc(cx, cy, rad, a + 0.012, next - 0.012);
    c.stroke();
    a = next;
  });
}
function choose(i) {
  state.p = Number(i);
  state.efisiensi = paket[state.p].efisiensi;
}
function render() {
  const r = route(),
    name = navs.find((n) => n[0] === r)[1];
  $("#crumbName").textContent = name;
  document.title = name + " · Satu Kampus";
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.dataset.nav === r) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  $("#utama").innerHTML = {
    ringkasan: overview,
    simulator,
    paket: compare,
    operasional: operational,
    sumber: sources,
  }[r]();
  icons();
  drawCharts();
  $("#tahun").onchange = (e) => {
    state.year = Number(e.target.value);
    render();
    $("#tahun").focus();
  };
  if ($("#pilihPaket"))
    $("#pilihPaket").onchange = (e) => {
      choose(e.target.value);
      render();
      $("#pilihPaket").focus();
    };
  if ($("#tekan"))
    $("#tekan").onchange = (e) => {
      state.tekan = e.target.checked;
      render();
      $("#tekan").focus();
    };
  if ($("#efis"))
    $("#efis").oninput = (e) => {
      state.efisiensi = Number(e.target.value);
      $("#efisOut").textContent = state.efisiensi + "%";
      const tpl = document.createElement("template");
      tpl.innerHTML = simulator();
      $("#utama .space").replaceWith(tpl.content.querySelector(".space"));
    };
  if ($("#kirim"))
    $("#kirim").onclick = () => {
      if (!$("#hemat").reportValidity() || $("#hemat").value === "") return;
      state.efisiensi = Number($("#hemat").value);
      location.hash = "simulator";
    };
}
$("#utama").addEventListener("click", (e) => {
  const el = e.target.closest(
    "[data-kpi],[data-paket],[data-seri],[data-pos],[data-detail]",
  );
  if (!el) return;
  if ("kpi" in el.dataset) metricDetail(Number(el.dataset.kpi));
  if ("paket" in el.dataset) choose(el.dataset.paket);
  if ("seri" in el.dataset) {
    state.jenis = el.dataset.seri;
    render();
    document.querySelector('[data-seri="' + state.jenis + '"]').focus();
  }
  if ("pos" in el.dataset) {
    const i = Number(el.dataset.pos),
      d = data();
    dialog(
      posNama[i],
      tag("Resmi") +
        '<div class="big">' +
        rupiah(d.pos[i]) +
        "</div><h3>Cara angka ini dihitung</h3><p>" +
        rupiah(d.pos[i]) +
        " ÷ " +
        rupiah(d.pendapatan) +
        " = " +
        fmt.format((d.pos[i] / d.pendapatan) * 100) +
        "% dari pendapatan tanpa pembatasan. " +
        (i === 3
          ? "Kategori menggabungkan hibah/sumbangan dan BPPTNBH."
          : i === 4
            ? "Kategori menggabungkan entitas anak dan pendapatan lainnya setelah kontrak serta RS/klinik dipisahkan."
            : "") +
        "</p><p>" +
        sumber +
        " · catatan 26, tahun " +
        state.year +
        ".</p>",
    );
  }
  if ("detail" in el.dataset) panelSource(el.dataset.detail);
});
const mobile = matchMedia("(max-width:760px)");
mobile.addEventListener("change", () => menu(false));
menu(false);
window.addEventListener("resize", drawCharts);
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
  $("#utama").focus({ preventScroll: true });
});
render();
