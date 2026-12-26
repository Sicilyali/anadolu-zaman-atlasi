// Independent regional sketches of delta fronts. No interpolated annual geometry.
// Only the delta-facing stretches are shown.

const ef = [
  [
    -600,
    [
      [27.378, 37.965],
      [27.366, 37.966],
      [27.354, 37.963],
      [27.36, 37.957],
      [27.364, 37.95],
      [27.363, 37.944],
      [27.357, 37.94],
      [27.349, 37.94],
      [27.343, 37.938],
      [27.338, 37.939],
      [27.336, 37.934],
      [27.329, 37.935],
      [27.319, 37.94],
      [27.31, 37.937],
      [27.302, 37.939],
      [27.296, 37.936],
      [27.287, 37.934],
    ],
  ],
  [
    -400,
    [
      [27.354, 37.963],
      [27.359, 37.958],
      [27.355, 37.956],
      [27.363, 37.955],
      [27.364, 37.951],
      [27.36, 37.949],
      [27.364, 37.947],
      [27.362, 37.943],
      [27.352, 37.942],
      [27.344, 37.94],
      [27.337, 37.94],
      [27.336, 37.934],
      [27.328, 37.935],
      [27.319, 37.94],
      [27.307, 37.937],
      [27.301, 37.939],
      [27.287, 37.934],
    ],
  ],
  [
    1,
    [
      [27.35, 37.958],
      [27.341, 37.952],
      [27.336, 37.954],
      [27.331, 37.952],
      [27.334, 37.949],
      [27.342, 37.947],
      [27.337, 37.945],
      [27.34, 37.942],
      [27.336, 37.94],
      [27.332, 37.941],
      [27.325, 37.939],
      [27.319, 37.94],
      [27.307, 37.937],
      [27.3, 37.939],
      [27.287, 37.934],
    ],
  ],
  [
    200,
    [
      [27.322, 37.96],
      [27.325, 37.957],
      [27.334, 37.953],
      [27.33, 37.95],
      [27.324, 37.951],
      [27.327, 37.948],
      [27.321, 37.947],
      [27.325, 37.943],
      [27.322, 37.941],
      [27.334, 37.937],
      [27.332, 37.936],
      [27.319, 37.94],
      [27.312, 37.938],
      [27.305, 37.938],
      [27.301, 37.939],
      [27.287, 37.934],
    ],
  ],
  [
    900,
    [
      [27.31, 37.955],
      [27.318, 37.953],
      [27.319, 37.951],
      [27.31, 37.948],
      [27.32, 37.947],
      [27.316, 37.944],
      [27.31, 37.942],
      [27.317, 37.942],
      [27.311, 37.939],
      [27.303, 37.94],
      [27.301, 37.937],
      [27.287, 37.934],
    ],
  ],
  [
    1200,
    [
      [27.288, 37.954],
      [27.293, 37.949],
      [27.292, 37.944],
      [27.295, 37.94],
      [27.292, 37.936],
      [27.287, 37.934],
    ],
  ],
];
const mi = [
  [
    -1500,
    [
      [27.305, 37.658],
      [27.333, 37.664],
      [27.371, 37.689],
      [27.39, 37.697],
      [27.399, 37.68],
      [27.432, 37.67],
      [27.457, 37.674],
      [27.489, 37.65],
      [27.51, 37.619],
    ],
  ],
  [
    -800,
    [
      [27.29, 37.654],
      [27.305, 37.648],
      [27.302, 37.625],
      [27.328, 37.627],
      [27.34, 37.641],
      [27.378, 37.648],
      [27.4, 37.632],
      [27.41, 37.65],
      [27.46, 37.645],
      [27.476, 37.626],
      [27.453, 37.611],
    ],
  ],
  [
    -300,
    [
      [27.25, 37.635],
      [27.276, 37.622],
      [27.286, 37.596],
      [27.304, 37.596],
      [27.329, 37.611],
      [27.341, 37.6],
      [27.362, 37.63],
      [27.391, 37.617],
      [27.4, 37.621],
      [27.435, 37.603],
      [27.463, 37.618],
    ],
  ],
  [
    1,
    [
      [27.248, 37.626],
      [27.266, 37.608],
      [27.271, 37.591],
      [27.284, 37.586],
      [27.305, 37.601],
      [27.322, 37.608],
      [27.34, 37.61],
      [27.367, 37.627],
      [27.39, 37.611],
      [27.412, 37.614],
      [27.416, 37.602],
      [27.442, 37.609],
    ],
  ],
  [
    300,
    [
      [27.232, 37.621],
      [27.253, 37.628],
      [27.26, 37.608],
      [27.27, 37.598],
      [27.29, 37.59],
      [27.275, 37.56],
      [27.26, 37.547],
      [27.29, 37.55],
      [27.31, 37.573],
      [27.336, 37.585],
      [27.351, 37.577],
      [27.373, 37.58],
      [27.381, 37.565],
      [27.397, 37.573],
    ],
  ],
  [
    1000,
    [
      [27.204, 37.616],
      [27.228, 37.619],
      [27.246, 37.615],
      [27.256, 37.588],
      [27.245, 37.562],
      [27.263, 37.55],
      [27.285, 37.542],
      [27.303, 37.55],
      [27.329, 37.552],
      [27.345, 37.544],
      [27.372, 37.544],
      [27.39, 37.55],
    ],
  ],
  [
    1500,
    [
      [27.189, 37.612],
      [27.202, 37.601],
      [27.201, 37.576],
      [27.207, 37.555],
      [27.2, 37.544],
      [27.222, 37.537],
      [27.243, 37.542],
      [27.249, 37.533],
      [27.264, 37.534],
      [27.267, 37.529],
      [27.25, 37.52],
      [27.23, 37.514],
      [27.21, 37.51],
    ],
  ],
];

const trade = [
  [
    "Antalya – Konya – Kayseri – Sivas – Erzurum",
    [
      [30.705, 36.89],
      [30.59, 37.1],
      [30.49, 37.32],
      [30.31, 37.55],
      [30.285, 37.72],
      [30.55, 37.765],
      [30.85, 37.87],
      [31.22, 37.98],
      [31.43, 37.93],
      [31.72, 37.68],
      [32.04, 37.76],
      [32.49, 37.87],
      [32.63, 37.995],
      [32.9, 38.07],
      [33.18, 38.18],
      [33.55, 38.25],
      [34.03, 38.37],
      [34.15, 38.44],
      [34.28, 38.48],
      [34.49, 38.56],
      [34.71, 38.62],
      [34.91, 38.71],
      [35.19, 38.73],
      [35.49, 38.72],
      [35.89, 38.98],
      [36.16, 39.15],
      [36.52, 39.28],
      [36.84, 39.5],
      [37.016, 39.75],
      [37.75, 39.87],
      [38.46, 39.89],
      [39.49, 39.75],
      [40.23, 39.91],
      [41.27, 39.9],
    ],
  ],
  [
    "Kayseri – Göksun – Maraş – Halep",
    [
      [35.49, 38.72],
      [35.83, 38.62],
      [36.39, 38.72],
      [36.5, 38.48],
      [36.49, 38.02],
      [36.7, 37.84],
      [36.925, 37.58],
      [36.84, 37.2],
      [36.64, 36.84],
      [37.16, 36.2],
    ],
  ],
  [
    "Sinop – Sivas – Malatya – Halep",
    [
      [35.15, 42.02],
      [34.92, 41.8],
      [34.77, 41.47],
      [35.06, 41.14],
      [35.46, 40.88],
      [35.83, 40.65],
      [36.55, 40.31],
      [37.016, 39.75],
      [37.39, 39.25],
      [37.54, 38.72],
      [38.31, 38.35],
      [38.13, 37.78],
      [37.63, 37.41],
      [37.38, 37.07],
      [37.16, 36.2],
    ],
  ],
];
function line(pts) {
  let p = new Path2D();
  for (let [a, h] of pts) p.lineTo(a, h);
  return p;
}
function segment(row) {
  const pts = row.at(-1),
    xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  return {
    row,
    p: line(pts),
    bounds: [
      Math.min(...xs),
      Math.min(...ys),
      Math.max(...xs),
      Math.max(...ys),
    ],
  };
}
const caravans = trade.map(segment);
let roman = [],
  loading,
  failed = false;
function load(repaint) {
  if (loading) return;
  loading = fetch("./roman.bin")
    .then((r) => {
      if (!r.ok) throw Error(r.status);
      return new Response(
        r.body.pipeThrough(new DecompressionStream("gzip")),
      ).json();
    })
    .then((rows) => {
      roman = rows.map(segment);
    })
    .catch(() => {
      failed = true;
      loading = null;
    })
    .finally(repaint);
}
function stage(list, y) {
  return y === 2026 ? null : list.filter((a) => a[0] <= y).at(-1);
}
export function landscape({ state, api, t, link, fmt }) {
  const at = (id) => document.getElementById(id);
  const backs = [
    ["milet", 26.71875, 37.996163, 1.230469, 0.695887],
    ["efes", 26.982422, 38.134557, 0.615234, 0.346475],
  ].map(([name, ...box]) => {
    let im = new Image();
    im.onload = () => {
      if (state().enabled[8]) api.paint(false);
    };
    im.src = "./" + name + ".webp";
    return [im, ...box];
  });
  const title = (i, k) =>
    k == null
      ? t("No earlier record", "Önceki kayıt yok")
      : i === 0 && k === 200
        ? t("Roman / early Byzantine", "Roma / Erken Bizans")
        : i === 0 && k === 900
          ? t("Middle Byzantine", "Orta Bizans")
          : k === 1200
            ? t("Late Byzantine", "Geç Bizans")
            : k === 1
              ? t("Turn of the era", "Milat çevresi")
              : "≈ " + fmt(k);
  function ui() {
    const { enabled: e, y, open } = state();
    if (!open) return;
    if (e[6] && !loading && !failed)
      load(() => {
        ui();
        api.paint(false);
      });
    at("geo8").innerHTML =
      '<div class="row">' +
      ["Efes", "Milet", t("Roman roads", "Roma yolları"), t("Trade", "Ticaret")]
        .map((n, i) => '<button data-focus="' + i + '">' + n + "</button>")
        .join("") +
      "</div>";
    let s = "";
    if (e[8]) {
      s +=
        '<b style="color:#6ff4f7">' +
        t("Delta fronts", "Delta cepheleri") +
        "</b>";
      for (let [i, l] of [ef, mi].entries()) {
        let f = stage(l, y);
        s +=
          "<div>" +
          (i ? "Milet" : "Efes") +
          " · " +
          (y === 2026 ? t("Modern", "Günümüz") : title(i, f?.[0])) +
          "</div>";
      }
      s +=
        "<small>" +
        t(
          "Approximate, last available phase. Cyan = selected, dots = previous. Modern relief. No interpolation.",
          "Yaklaşık son kaynak evresi. Turkuaz çizgi kaynak evresi, gri noktalar önceki cephe. Rölyef günümüz. Ara yıllar için yeni çizim üretilmez.",
        ) +
        '</small><div class="row">' +
        [-1300, -700, -560, -323, -89, 200, 395, 1025, 1237, 1517, 2026]
          .map((a) => '<button data-era="' + a + '">' + fmt(a) + "</button>")
          .join("") +
        "</div>" +
        link("Efes · fig. 1", "https://cnrs.hal.science/hal-04255653") +
        " · " +
        link(
          "Milet · fig. 1",
          "https://doi.org/10.11588/propylaeum.905.c11770",
        );
    }
    if (e[6])
      s +=
        '<p style="color:#ffc59d">' +
        link("Itiner-e", "https://doi.org/10.5281/zenodo.17122148") +
        " · " +
        (roman.length || (failed ? t("Load error", "Yüklenemedi") : "…")) +
        "<br>" +
        t(
          "Solid certain · dashed conjectured · dotted hypothetical",
          "Düz kesin · kesik olası · noktalı varsayımsal",
        ) +
        "</p>";
    if (e[7])
      s +=
        '<p style="color:#ffdc70">' +
        link(
          t("Seljuk trade corridors", "Selçuklu ticaret koridorları"),
          "https://open.metu.edu.tr/bitstream/handle/11511/14191/index.pdf#page=122",
        ) +
        " · XIII<br>" +
        trade.map((a) => a[0]).join("<br>") +
        "</p>";
    if (e[6] || e[7])
      s +=
        "<small>" +
        t(
          "Roads are period references across all dates. Tap a line. Gold routes are approximate links between known stops.",
          "Yollar tüm yıllarda dönem referansı olarak görünür. Çizgiye dokun. Sarı rotalar belgeli duraklar arasındaki yaklaşık bağlantılardır.",
        ) +
        "</small>";
    at("geoNote").innerHTML = s;
  }
  function nearest(a, b) {
    let { enabled: e } = state(),
      dist = Math.min(0.14, api.camera()[2] * 0.018),
      found;
    for (let group of [e[6] ? roman : [], e[7] ? caravans : []])
      for (let {
        row,
        bounds: [l, d, r, u],
      } of group) {
        if (a < l - dist || a > r + dist || b < d - dist || b > u + dist)
          continue;
        const p = row.at(-1);
        for (let j = 1; j < p.length; j++) {
          let [x, y] = p[j - 1],
            dx = p[j][0] - x,
            dy = p[j][1] - y,
            f = Math.max(
              0,
              Math.min(
                1,
                ((a - x) * dx + (b - y) * dy) / (dx * dx + dy * dy || 1),
              ),
            );
          let gap = Math.hypot(a - x - f * dx, b - y - f * dy);
          if (gap < dist) {
            found = row;
            dist = gap;
          }
        }
      }
    at("geoPick").textContent = found
      ? found.length === 2
        ? found[0]
        : found.slice(0, 6).filter(Boolean).join(" · ")
      : "";
  }
  function paint(g, S, box) {
    let { open, enabled: e, y } = state();
    if (!open) return;
    g.save();
    g.lineJoin = "round";
    g.lineCap = "round";
    function stroke(p, color, width, dash = []) {
      g.strokeStyle = color;
      g.lineWidth = width / S;
      g.setLineDash(dash.map((a) => a / S));
      g.stroke(p);
    }
    if (e[8] && api.camera()[2] < 1.4 && !state().compare) {
      g.save();
      g.scale(1, -1);
      for (let [im, x, y, w, h] of backs)
        if (im.naturalWidth) g.drawImage(im, x, -y, w, h);
      g.restore();
    }
    if (e[8])
      for (let [i, l] of [ef, mi].entries()) {
        let f = stage(l, y);
        if (!f) continue;
        let j = l.indexOf(f),
          pts = f[1];
        stroke(line(pts), "#009ac040", 14);
        if (j) stroke(line(l[j - 1][1]), "#e8eceddb", 1.9, [1, 4]);
        stroke(line(pts), "#062e40", 5);
        stroke(line(pts), "#6ff4f7", 3, [7, 3]);
      }
    for (let group of [e[6] ? roman : [], e[7] ? caravans : []])
      for (let {
        p,
        row,
        bounds: [l, d, r, u],
      } of group) {
        if (r < box.x || l > box.x + box.w || u < box.y - box.h || d > box.y)
          continue;
        let tr = row.length === 2,
          w = tr ? 2.7 : S < 50 ? 0.85 : 1.9,
          dash = tr
            ? [9, 3, 2, 3]
            : row[3] === "Certain"
              ? []
              : row[3] === "Conjectured"
                ? [5, 3]
                : [1, 4];
        stroke(p, "#0c1a2bca", w + 1.75, dash);
        stroke(p, tr ? "#ffdf66" : "#ffaf88", w, dash);
      }
    g.restore();
  }
  return { ui, nearest, paint };
}
