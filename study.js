import {sites,roads} from "./src/markers.js";
import {snapshot} from "./src/lesson.js?v=19";
import {pilot} from "./src/pilot.js?v=19";
import {workspace,captions} from "./src/workspace.js?v=19";
import {dashboard} from "./src/deltas.js?v=19";
import {evidence} from "./src/ephesus.js?v=19";
import { landscape } from "./src/landscape.js?v=19.2";
export async function research(api) {
  const { atlasRows, geometry, IMAGES, EXTRA, CITYTEXT, ep, path } = api;
  const $ = (id) => document.getElementById(id),
    q = new URLSearchParams(location.search);
  let open = q.has("deltas") || q.has("logs") || q.has("story") || q.has("lab") || q.has("m") || q.has("lang"),
    delay;
  let tr = (q.get("lang") || document.documentElement.lang) !== "en",
    y = +q.get("y") || 1453,
    b = +q.get("b") || 1699,
    m = q.has("m") ? +q.get("m") : 2,
    d = q.get("d") === "1",
    x = +q.get("x") || 31,
    v = +q.get("v") || 39,
    z = +q.get("z") || 39,
    pt = q.has("p") ? q.get("p").split(",").map(Number) : null;
  const t = (en, tu) => (tr ? tu : en),
    put = (id, s) => ($(id).textContent = s),
    fmt = (a) =>
      a < 0 ? t(-a + " BCE", "MÖ " + -a) : a === 2026 ? t("Today", "Bugün") : a,
    link = (n, u) =>
      '<a target="_blank" rel="noreferrer" href="' + u + '">' + n + " ↗</a>",
    C = link("Cliopatria", "https://doi.org/10.1038/s41597-025-04516-9"),
    P = link("Padişahlar Atlası", "https://doi.org/10.5281/zenodo.24258905"),
    ne = link("Natural Earth", "https://naturalearthdata.com");
  const films = [
    [-1650, -1300],
    [200, 395, 600],
    [1097, 1200, 1237],
    [1299, 1326, 1453],
    [1453, 1517, 1699, 1878, 1914],
    [1914, 1922, 1923, 1939],
  ];
  const notes = {
    "-1650": [
      "Early Hittite heartland around Hattusa.",
      "Hattuşa çevresindeki erken Hitit çekirdeği.",
    ],
    "-1300": [
      "Hittite rule extended towards Syria.",
      "Hitit egemenliği Suriye yönünde genişledi.",
    ],
    200: [
      "Rome linked Anatolian provinces across the Mediterranean.",
      "Roma, Anadolu eyaletlerini Akdeniz ağına bağladı.",
    ],
    395: [
      "After Theodosius died, his sons ruled the two halves.",
      "Theodosius ölünce iki yarıyı oğulları yönetti.",
    ],
    600: [
      "Constantinople anchored the eastern empire.",
      "Konstantinopolis doğu imparatorluğunun merkeziydi.",
    ],
    1097: [
      "The loss of Nicaea shifted Seljuk power inland.",
      "İznik kaybedilince Selçuklu ağırlığı iç kesimlere kaydı.",
    ],
    1200: [
      "Konya was the political centre of Rum.",
      "Konya Anadolu Selçuklularının siyasi merkeziydi.",
    ],
    1237: [
      "Kayqubad I died before the Mongol victory of 1243.",
      "I. Alâeddin Keykubad 1243 Moğol zaferinden önce öldü.",
    ],
    1299: [
      "Traditional founding date, disputed.",
      "Geleneksel kuruluş tarihi tartışmalıdır.",
    ],
    1326: [
      "Bursa became an Ottoman centre after its surrender.",
      "Bursa teslim olunca Osmanlı merkezi oldu.",
    ],
    1453: [
      "Constantinople fell on 29 May, ending Byzantine rule.",
      "29 Mayıs’ta İstanbul alındı ve Bizans yönetimi sona erdi.",
    ],
    1517: [
      "The conquest of Egypt ended the Mamluk sultanate.",
      "Mısır’ın fethi Memlük Sultanlığı’nı sona erdirdi.",
    ],
    1699: [
      "Karlowitz transferred much of Ottoman Hungary to the Habsburgs.",
      "Karlofça ile Osmanlı Macaristanı’nın çoğu Habsburglara geçti.",
    ],
    1878: [
      "Berlin recognised the independence of Romania, Serbia and Montenegro.",
      "Berlin’de Romanya, Sırbistan ve Karadağ’ın bağımsızlığı tanındı.",
    ],
    1914: [
      "The empire entered World War I.",
      "Osmanlı I. Dünya Savaşı’na girdi.",
    ],
    1922: [
      "The assembly abolished the sultanate.",
      "Meclis saltanatı kaldırdı.",
    ],
    1923: [
      "The Republic was proclaimed on 29 October.",
      "29 Ekim’de Cumhuriyet ilan edildi.",
    ],
    1939: ["Hatay joined Turkey.", "Hatay Türkiye’ye katıldı."],
  };
  const [[keys, ch, , , zones], areas] = EXTRA,
    pa = {},
    names = Object.fromEntries(
      CITYTEXT.trim()
        .split("\n")
        .map((l) => l.split("|").slice(0, 2)),
    );
  let cachedRows;
  const worldRows=()=>cachedRows?.length===atlasRows.length?cachedRows:
    (cachedRows=atlasRows.map((r) => ({
    n: r.name,
    f: r.f,
    h: r.t,
    raw: r,
    get p() {
      return geometry(r);
    },
  })));
  const relief=api.images[3];
  // Compile a historical polygon only when a selected year needs it.
  for(const key of new Set(Object.values(keys))){
    Object.defineProperty(pa,key,{enumerable:true,configurable:true,get(){
      const value=api.boundary(key,areas[key]);
      Object.defineProperty(pa,key,{value,enumerable:true});
      return value;
    }});
  }
  const elevations=sites.filter(r=>r[3]!==3).map(r=>{
    const x=Math.trunc((r[1]-23)*1095/24),y=Math.trunc((46-r[2])*819/14);
    return x>=0&&x<1096&&y>=0&&y<820?api.dem[4*(y*1096+x)]*20:0;
  });
  let heat;
  function turnover() {
    let h = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
    h.canvas.width = 700;
    h.canvas.height = 450;
    let counts = new Uint16Array(315000),
      prev;
    for (let k of Object.keys(pa).filter((k) => k <= 1922)) {
      h.resetTransform();
      h.clearRect(0, 0, 700, 450);
      h.setTransform(10, 0, 0, -10, -50, 550);
      h.fill(pa[k], "evenodd");
      let a = h.getImageData(0, 0, 700, 450).data;
      if (prev)
        for (let i = 0; i < counts.length; i++) {
          let j = i * 4 + 3;
          if (a[j] > 127 !== prev[j] > 127) counts[i]++;
        }
      prev = a;
    }
    let out = h.createImageData(700, 450);
    counts.forEach((n, i) => {
      if (n)
        out.data.set(
          n > 3
            ? [255, 248, 110, 255]
            : n > 1
              ? [255, 127, 40, 230]
              : [109, 66, 145, 215],
          4 * i,
        );
    });
    h.putImageData(out, 0, 0);
    return h.canvas;
  }
  let years = [
    ...ep.slice(0, 15).map((r) => +r[0].replace("MÖ ", "-")),
    ...Array.from({ length: 624 }, (_, i) => 1299 + i),
    1923,
    1938,
    1939,
    2026,
  ];
  for(const option of $("jump").options){
    if(!option.value)continue;
    const year=years[+option.value];
    notes[year]??=[captions[year],option.textContent.split(" · ").slice(1).join(" · ")];
  }
  if (![0, 1, 2].includes(m)) m = 0;
  if (!years.includes(y)) y = 1453;
  if (!keys[b] || b > 1922) b = 1699;

  let extra = {};
  for (let [i, a] of [
    [0, -1650],
    [25, 1923],
    [26, 1938],
    [27, 1939],
  ])
    Object.defineProperty(extra,a,{get(){
      const value=ep[i][3]
      .filter((r) => ["hit", "tur", "hat"].includes(r.id))
      .map((r) => ({ ...r, n: r.n + " *", f: a, h: a }));
      Object.defineProperty(extra,a,{value});
      return value;
    },configurable:true});
  let modern,
    world = (a) =>
      a === 2026
        ? (modern ??= ep.at(-1)[3].map(r=>({...r,f:2026,h:2026})))
        : worldRows()
            .filter(
              (r) =>
                r.f <= a &&
                a <= r.h &&
                !(
                  extra[a] &&
                  ["Ottoman Empire", "Republic of Turkey"].includes(r.n)
                ),
            )
            .concat(extra[a] || []),
    ott = (a) => world(a).filter((r) => r.n === "Ottoman Empire"),
    A,
    B,
    W,
    H,
    S,
    L,
    R,
    timer,
    anim,
    report = "",
    history = [],
    enabled = [true, ...Array(8).fill(false)],
    mask = document.createElement("canvas").getContext("2d");
  const hit = (p, a, b) => p && mask.isPointInPath(p, a, b, "evenodd"),
    label = (r) => (tr && names[r.n]) || r.n,
    opts = (id, l, i) => {
      $(id).innerHTML = l
        .map((n, j) => '<option value="' + j + '">' + n + "</option>")
        .join("");
      $(id).selectedIndex = i;
    };
  function ui() {
    if(delta.open||logs.open)space="research";
    else if(enabled[8]&&space!=="research"&&space!=="stories"&&!(space==="explore"&&pt))space="landscape";
    else if((enabled[6]||enabled[7])&&!enabled[8]&&space!=="research")space="networks";
    spaces.render(space);
    $("share").parentElement.id="quick19";
    $("mode").parentElement.id="modeRow19";
    $("design19").after($("quick19"));
    if(space==="explore")$("sub").after($("search"));
    else $("range").after($("search"));
    api.politics((enabled[8]||space==="networks"));
    $("tools").hidden=!tr;
    open=true;

    const translations={"Dönüm noktasına git":"Go to key date","Önceki yıl":"Previous year","Sonraki yıl":"Next year","Osmanlı yılı, 1299 ile 1922 arasında":"Ottoman year, 1299 to 1922","Kuzeyi üste getir":"Reset north","Yaklaş":"Zoom in","Uzaklaş":"Zoom out","Sola döndür":"Rotate left","Sağa döndür":"Rotate right","Düz ve eğik görünüm":"Switch flat and tilted views","Başlangıç görünümü":"Reset view","Bölge geçmişi":"Regional history","Devlet veya merkez ara":"Find polity or centre","Zamanı oynat / duraklat":"Play or pause","Önceki sınır değişimi":"Previous boundary change","Tarih kesiti":"Time slice","Sonraki sınır değişimi":"Next boundary change"};
    for(const attr of ["title","aria-label","placeholder"])for(const node of document.querySelectorAll("["+attr+"]")){
      const key="data-original-"+attr, original=node.getAttribute(key)||node.getAttribute(attr);
      if(translations[original]){node.setAttribute(key,original);node.setAttribute(attr,t(translations[original],original))}
    }
    for(const node of $("years").children)node.textContent=fmt(years[node.dataset.i]);
    $("current").textContent=fmt(y);
    document.documentElement.lang = tr ? "tr" : "en";
    const heading=document.querySelector("h1.reader");
    if(heading){
      heading.textContent=t("Anatolia Through Time","Anadolu Zaman Atlası");
      document.title=heading.textContent+t(" | Interactive 3D historical atlas"," | Etkileşimli 3B tarih atlası");
    }
    put("lang", tr ? "English" : "Türkçe");
    put("share", t("Copy link", "Bağlantıyı kopyala"));
    put(
      "sub",
      t(
        "Explore the changing political landscape of Anatolia.",
        "Anadolu’nun değişen siyasi coğrafyasını keşfet.",
      ),
    );
    if(space!=="explore")put("sub",{
      stories:t("Choose a geographical question.","Bir coğrafya sorusu seç."),
      landscape:t("Coasts, terrain and harbours","Kıyılar, arazi ve limanlar"),
      networks:t("Choose a network to visit its historical period.","Dönemine gitmek için bir yol ağı seç."),
      research:t("Compare models and inspect sources.","Modelleri karşılaştır ve kaynakları incele.")
    }[space]);
    opts(
      "mode",
      [
        t("Two sources · Ottoman", "İki kaynak · Osmanlı"),
        t("Two dates · Ottoman", "İki tarih · Osmanlı"),
        t("Political atlas", "Siyasi atlas"),
      ],
      m,
    );
    opts("other", years.slice(15, -4), b - 1299);
    $("search").placeholder = t("Find Smyrna, İznik…", "Smyrna, İznik ara…");
    $("names").innerHTML = sites
      .map((r) => "<option>" + r[0] + "</option>")
      .join("");
    put("ls", t("Places across periods", "Dönemler boyunca yerler"));
    $("layers").innerHTML = [
      t("Ancient cities", "Antik kentler"),
      t("Settlements", "Yerleşimler"),
      t("Heritage", "Miras"),
      t("Battles · vicinity", "Savaşlar · çevre"),
      t("Relief · Mapzen", "Rölyef · Mapzen"),
      t("PA turnover · 1299–1922", "PA değişim · 1299–1922"),
    ]
      .map(
        (n, i) =>
          "<label><input type=checkbox " +
          (enabled[i] ? "checked" : "") +
          ">" +
          n +
          "</label> ",
      )
      .join("");
    $("layers").innerHTML +=
      "<p><small>" +
      t(
        "PA changes per cell · purple 1, orange 2–3, yellow 4+. Modern elevation of 10 sample sites (m), below 250 / 250–999 / 1000+",
        "Hücrede PA değişimi · mor 1, turuncu 2–3, sarı 4+. 10 örnek yerin güncel yükseltisi (m), 250 altı / 250–999 / 1000+",
      ) +
      " → " +
      [
        elevations.filter((n) => n < 250).length,
        elevations.filter((n) => n >= 250 && n < 1000).length,
        elevations.filter((n) => n >= 1000).length,
      ].join(" / ") +
      "</small></p>";
    put("cs", t("Cinematic mode", "Sinema modu"));
    opts(
      "film",
      tr
        ? [
            "Hitit",
            "Roma",
            "Selçuklu",
            "Kuruluş",
            "Genişleme ve daralma",
            "Cumhuriyet",
          ]
        : [
            "Hittites",
            "Rome",
            "Seljuks",
            "Ottoman origins",
            "Expansion & retreat",
            "Republic",
          ],
      Math.max(0, $("film").selectedIndex),
    );
    put("ms", t("Sources & limitations", "Kaynaklar ve sınırlamalar"));
    put("cite", t("Export citation", "Atıf indir"));
    $("methods").innerHTML =
      C +
      " · " +
      P +
      " · " +
      ne +
      "<p>" +
      t(
        "Generalised modern coast. Dashed lines are approximate. Dots mark changes with uncertain dates. No independent specialist review. Place markers are approximate and timeless.",
        "Genelleştirilmiş modern kıyı. Kesikler yaklaşık sınır, noktalar tarihi belirsiz değişimdir. Bağımsız uzman incelemesi yok. Yer işaretleri yaklaşık ve dönemden bağımsızdır.",
      ) +
      "</p>";

    for (let [id, en, tu] of [
      ["capitals", "★ Centres", "★ Merkezler"],
      ["delta", "Changes", "Değişimler"],
      ["wide", "Zoom out", "Geniş açı"],
      ["borders", "Borders", "Sınırlar"],
      ["about", "Sources", "Kaynaklar"],
      ["show", "Details", "Bilgi"],
    ])
      put(id, t(en, tu));
    $("layers").insertAdjacentHTML(
      "beforeend",
      "<label><input type=checkbox " +
        (enabled[6] ? "checked" : "") +
        ">" +
        t("Roman road network", "Roma yol ağı") +
        "</label><label><input type=checkbox " +
        (enabled[7] ? "checked" : "") +
        ">" +
        t("Seljuk trade routes", "Selçuklu ticaret yolları") +
        "</label><label><input type=checkbox " +
        (enabled[8] ? "checked" : "") +
        ">" +
        t("Shores, rivers & harbours", "Kıyılar, akarsular ve limanlar") +
        '</label><div id="context"></div>',
    );
    toggle(open);
  }
  let queuedPoint,exampleFocus;
  function context() {
    local.render(space,api.worldReady()?pt:null,y,geo.seas,enabled[8]);
    geo.ui();
    if(queuedPoint&&queuedPoint===pt&&$("shoreHistory")&&space==="explore")focusPilot();
    if(open){
      $("geo8").insertAdjacentHTML("beforeend",'<div class="row"><button data-logtoggle="1">'+(logs.open?t("Close profiles","Kesitleri kapat"):t("Ephesus · core profiles","Efes · sondaj kesitleri"))+'</button><button hidden data-logfocus="1"></button></div>');
      logs.render(y);delta.render(y,geo.seas);
    }
    if (enabled[5] && compare()) {
      $("context").textContent = t(
        "Turnover available in Political atlas mode.",
        "Değişim yoğunluğunu görmek için Siyasi atlas seçin.",
      );
      return;
    }
    $("context").innerHTML =
      (geo.active(6)
        ? "<p>" +
          link("Via Sebaste", "https://www.anatolianroads.org/via-sebaste/") +
          t(
            " · Augustan road network. The southern starting point is debated.",
            " · Augustus dönemi yol ağı. Güney başlangıcı tartışmalıdır.",
          ) +
          "</p>"
        : "") +
      (geo.active(7)
        ? "<p>" +
          link(
            "Sultanhanı",
            "https://www.ktb.gov.tr/genel/medya/iltanitimbrosuru-eng/aksaray_eng.pdf#page=55",
          ) +
          t(
            " · Caravan station between Konya and Aksaray.",
            " · Konya ile Aksaray arasındaki kervan durağı.",
          ) +
          "</p>"
        : "") +
      (enabled[8]
        ? "<p>" +
          link(
            "Ephesus",
            "https://www.sciencedirect.com/science/article/pii/S104061821631521X",
          ) +
          " · " +
          link(
            "Miletus",
            "https://www.miletgrabung.uni-hamburg.de/en/milet/milet-landschaft.html",
          ) +
          t(
            " · Sediment from the Little and Great Maeander rivers shifted shorelines seaward. Markers locate ancient cities, not surveyed harbour edges.",
            " · Küçük ve Büyük Menderes’in alüvyonları kıyıyı denize doğru ilerletti. Noktalar antik kent konumlarıdır. Liman sınırları ölçülmemiştir.",
          ) +
          "</p>"
        : "");
  }
  function toggle(value) {
    open = value;
    $("lab").hidden = !open;
    $("base").hidden = open;
    const side = document.querySelector("aside");
    side.classList.toggle("lab", open);
    if (open && !matchMedia("(max-width:850px),(max-height:580px)").matches) side.classList.remove("fold");
    side.scrollTop = 0;
    document.querySelector("header strong").textContent = t(
      "Anatolia",
      "Anadolu",
    );
    document.querySelector("header small").textContent = t(
      "THROUGH TIME",
      "ZAMAN ATLASI",
    );
    $("hint").textContent = t(
      "Right-drag to rotate · Scroll to zoom · Click to inspect",
      "Sağ tuşla döndür · Tekerlekle yakınlaş · Nokta seç",
    );
    for (let option of $("jump").options) {
      option.dataset.tr ??= option.textContent;
      let yr = years[+option.value];
      option.textContent = tr
        ? option.dataset.tr
        : option.value === ""
          ? "Key dates"
          : fmt(yr) + (notes[yr] ? " · " + notes[yr][0] : "");
    }
    put(
      "tools",
      open ? t("← Atlas details", "← Atlas bilgileri") : t("Research","Analiz"),
    );
    context();
    refresh();
  }
  $("tools").onclick = () => {
    stop();
    toggle(!open);
  };
  const compare = () => open && m !== 2,
    split = () => compare() && !(d && A && B);
  const green = "#279e7c",
    orange = "#e79435",
    purple = "#ac83cf",
    white = "#eae6db";

  function overlay(g, side, S, land) {
    if (!open) return;
    g.save();
    function fill(p, color) {
      if (p) {
        g.fillStyle = color;
        g.fill(p, "evenodd");
      }
    }
    function edge(p, col, dash = [5, 3]) {
      if (!p) return;
      g.strokeStyle = col;
      g.lineWidth = 1.25 / S;
      g.setLineDash(dash.map((n) => n / S));
      g.stroke(p);
    }

    if (compare()) {
      if (!split()) {
        function hatch(p, col, dir) {
          fill(p, col);
          g.save();
          g.clip(p, "evenodd");
          g.resetTransform();
          let { width: w, height: h } = g.canvas;
          g.beginPath();
          for (let i = -h; i < w + h; i += 17) {
            g.moveTo(i, 0);
            g.lineTo(i + dir * h, h);
          }
          g.lineWidth = 2;
          g.strokeStyle = "#fff8dd65";
          g.stroke();
          g.restore();
        }
        hatch(A, orange, 1);
        hatch(B, purple, -1);
        g.save();
        g.clip(A, "evenodd");
        fill(B, green);
        g.restore();
        edge(A, "white");
        edge(B, "#181427", [1, 2]);
      } else {
        let p = side ? B : A;
        if (p) {
          fill(p, side ? purple : orange);
          edge(p, "white");
        } else fill(land, white);
      }
    }
    if(!enabled[8]&&space!=="networks")for (let r of ch[y] || [])
      if (r[6] !== "confirmed" && zones[r[0]])
        edge(path(zones[r[0]]), "yellow", [1, 2]);
    if (enabled[4] || enabled[5]) {
      g.save();
      g.scale(1, -1);
      if (enabled[4]) {
        g.globalAlpha = 0.45;
        g.globalCompositeOperation = "overlay";
        g.drawImage(relief, 23, -46, 24, 14);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 1;
      }
      if (enabled[5] && !compare())
        g.drawImage((heat ??= turnover()), 5, -55, 70, 45);
      g.restore();
    }

    g.restore();
  }
  function markers(g, project) {
    if (!open) return;
    g.save();
    g.font = "bold 12px system-ui";
    g.lineWidth = 3;
    g.strokeStyle = "#142931";
    g.setLineDash([]);
    if(pt){
      const [u,v]=project(...pt);g.beginPath();g.arc(u,v,13,0,Math.PI*2);
      g.strokeStyle="#fff";g.lineWidth=6;g.stroke();g.strokeStyle="#a94825";g.lineWidth=3;g.stroke();g.strokeStyle="#142931";
    }
    let taken = [];
    for (let [n, a, h, i] of [
      ...(pt ? [["", ...pt, 4]] : []),
      ...(enabled[8] && api.camera()[2] < 1.4
        ? [
            ["Artemision", 27.363, 37.949, 8],
            ["Priene", 27.298, 37.66, 8],
            ["Myous", 27.45, 37.59, 8],
            [
              y < 1500
                ? t("Latmian Gulf", "Latmos Körfezi")
                : t("Lake Bafa", "Bafa Gölü"),
              27.46,
              37.5,
              8,
            ],
          ]
        : []),
      ...roads,
      ...sites,
    ]) {
      if (i !== 4 && !geo.active(i)) continue;
      if (
        i === 0 &&
        enabled[8] &&
        (n.startsWith("Efes") || n.startsWith("Milet"))
      )
        continue;
      let [u, j] = project(a, h);
      g.fillStyle =
        { 4: "#fff", 6: "#ff9b72", 7: "#ffdf72", 8: "#64eff6" }[i] || "#ffdd93";
      g.beginPath();
      g.arc(u, j, i === 4 ? 7 : 4, 0, 7);
      g.fill();
      g.stroke();
      if (
        !n ||
        taken.some(([p, q]) => Math.abs(p - u) < 80 && Math.abs(q - j) < 16)
      )
        continue;
      taken.push([u, j]);
      g.strokeText(n.split(" ·")[0], u + 7, j);
      g.fillText(n.split(" ·")[0], u + 7, j);
    }

    g.restore();
    geo.rivers.labels(g, project);
  }
  function owners(a) {
    return (
      world(a)
        .filter(
          (r) =>
            (!r.raw ||
              (pt[0] >= r.raw.x0 - 0.01 &&
                pt[0] <= r.raw.x1 + 0.01 &&
                pt[1] >= r.raw.y0 - 0.01 &&
                pt[1] <= r.raw.y1 + 0.01)) &&
            hit(r.p, ...pt),
        )
        .map(label)
        .join(" / ") || "—"
    );
  }
  let historyKey;
  function refreshInfo() {
    const waiting=pt && !api.worldReady();
    $("csv").disabled=!!waiting;
    if(waiting){
      const selected=pt;
      $("studyInfo").textContent=t("Loading point history…","Nokta geçmişi yükleniyor…");
      api.ensureWorld().then(ok=>{
        if(pt!==selected)return;
        if(ok){refreshInfo();if(space==="explore")focusPilot()}
        else $("studyInfo").textContent=t("History unavailable. Select again.","Geçmiş yüklenemedi. Yeniden seçin.");
      });
      return;
    }
    context();
    if (!keys[y] || y > 1922) m = 2;
    $("mode").selectedIndex = m;
    A = m === 0 ? ott(y)[0]?.p : pa[keys[y]];
    B = pa[keys[m === 1 ? b : y]];
    $("other").hidden = m !== 1;
    $("diff").hidden = m === 2;
    $("diff").disabled = !A || !B;
    $("split").style.display = m === 2 || (d && A && B) ? "none" : "block";
    put(
      "diff",
      d && A && B
        ? t("Split view", "Bölünmüş ekran")
        : t("Show differences", "Farkları göster"),
    );
    let left = m === 0 ? "Cliopatria " + y : "A · " + y,
      right = m === 0 ? "Padişahlar " + keys[y] : "B · " + b;
    if(m===1){
      left+=" → "+keys[y];
      right+=" → "+keys[b];
    }
    put(
      "pair",
      m === 2
        ? fmt(y) + " · " + (y === 2026 ? "Natural Earth" : "Cliopatria")
        : "‹ " + left + "   |   " + right + " ›",
    );
    $("swatch").innerHTML =
      m !== 2 && d && A && B
        ? '<span style="color:#54d8ac">■ ' +
          t("Both", "Ortak") +
          '</span>　<span style="color:#ffb050">╲ ' +
          t("Left only", "Yalnız sol") +
          '</span>　<span style="color:#d6afff">╱ ' +
          t("Right only", "Yalnız sağ") +
          "</span>"
        : t("– – Approximate · Click a point", "– – Yaklaşık · Nokta seç") +
          (m !== 2 && (!A || !B)
            ? t(" · □ Missing layer", " · □ Katman yok")
            : "");
    if(m===1)$("swatch").append(t(" · Ottoman only. Background A. → model year"," · Yalnız Osmanlı. Altlık A. → model yılı"));
    put("range", world(y).length + t(" records", " kayıt"));
    let o = ott(y)[0],
      src =
        y === 2026
          ? ne
          : C +
            (o ? " · " + o.f + "–" + o.h : "") +
            (keys[y] && y <= 1922 && m !== 2
              ? "<br>" + P + " · " + keys[y] + (m === 1 ? " / " + keys[b] : "")
              : "");
    let html =
      "<h2>" +
      fmt(y) +
      "</h2>" +
      (notes[y]?.[+tr] || "") +
      "<p>" +
      src +
      "</p>";
    if (extra[y])
      html +=
        "<p>* " +
        t(
          "Atlas v5 · approximate editorial sketch",
          "Atlas v5 · yaklaşık editoryal çizim",
        ) +
        "</p>";
    if (pt)
      html +=
        "<small>" +
        world(y)
          .filter((r) => hit(r.p, ...pt))
          .map((r) => label(r) + " · " + fmt(r.f) + "–" + fmt(r.h))
          .join("<br>") +
        "</small><br>";
    if (m === 1) html += "<p>" + b + " · " + (notes[b]?.[+tr] || "") + "</p>";
    if (m !== 2)
      html +=
        "<small>" +
        t(
          "Ottoman outlines only. Political scope unverified. Differences may reflect dependencies, scale or timing. Background at ",
          "Yalnız Osmanlı çizimleri. Siyasi kapsam eşitliği doğrulanmadı. Farklar bağlılık, ölçek veya tarihten kaynaklanabilir. Altlık yılı ",
        ) +
        y +
        ".</small>";
    if (pt) {
      let [a, h] = pt;
      let nearby = sites
        .map((r) => [
          r,
          111 *
            Math.hypot((a - r[1]) * Math.cos((h * Math.PI) / 180), h - r[2]),
        ])
        .sort((r, s) => r[1] - s[1]);
      html +=
        "<section><h3>" +
        t("The history beneath your feet", "Seçtiğin noktanın tarihi") +
        "</h3>" +
        h.toFixed(3) +
        "°, " +
        a.toFixed(3) +
        "°<p>" +
        owners(y) +
        " · " +
        (y === 2026 ? ne : C) +
        "</p>";
      if (m !== 2)
        html += [A, B]
          .map(
            (p, i) =>
              (i ? right : left) +
              " " +
              (!p
                ? "—"
                : hit(p, a, h)
                  ? t("inside", "içinde")
                  : t("outside", "dışında")),
          )
          .join("<br>");
      html +=
        "<p>" +
        nearby
          .slice(0, 3)
          .map(([r, n]) => link(r[0], r[4]) + " ≈ " + Math.round(n) + " km")
          .join("<br>") +
        "</p>";
      if (nearby.some(([r, n]) => r === sites[1] && n < 35))
        html += link(
          t("Ephesus · coastal sedimentation", "Efes · kıyı birikimi"),
          "https://www.sciencedirect.com/science/article/pii/S104061821631521X",
        );
      const key=JSON.stringify([pt,t("en","tr")]);
      if(historyKey!==key){
      history = [];
      for (let j of years) {
        let n = owners(j),
          p =
            j >= 1299 && j <= 1922 ? (hit(pa[keys[j]], a, h) ? "✓" : "×") : "—",
          l = history.at(-1);
        if (j > 1299 && j <= 1922 && n === l[2] && p === l[3]) l[1] = j;
        else history.push([j, j, n, p]);
      }
      historyKey=key;
      }
      let switches = history.filter(
        (r, i) =>
          i &&
          r[2] !== "—" &&
          history[i - 1][2] !== "—" &&
          r[2] !== history[i - 1][2] &&
          r[0] <= 1922,
      ).length;
      html +=
        "<p>" +
        t("Observed label changes", "Gözlenen ad değişimi") +
        " · " +
        switches +
        "</p>";
      html +=
        "<details><summary>" +
        t("Point history", "Nokta geçmişi") +
        " · " +
        history.length +
        "</summary><small>Cliopatria / PA ✓ × · — " +
        t("no match", "eşleşme yok") +
        "</small>" +
        history
          .map(
            ([i, j, n, p]) =>
              '<p><button data-y="' +
              i +
              '">' +
              fmt(i) +
              (i === j ? "" : "–" + j) +
              "</button> " +
              n +
              " · " +
              p +
              "</p>",
          )
          .join("") +
        "</details></section>";
    }
    if (ch[y] && y <= 1922)
      html +=
        (tr?"<section><h3>Bölge kayıtları</h3>":"<details><summary>Regional records · original Turkish sources</summary>") +
        ch[y]
          .map(
            (r) =>
              "<p>" +
              (r[6] !== "confirmed" ? "⋯ " + r[6] + " " : "") +
              (r[4]?.startsWith("https://") ? link(r[1], r[4]) : r[1]) +
              " · " +
              r[3] +
              "</p>",
          )
          .join("") +
        (tr?"</section>":"</details>");

    $("studyInfo").innerHTML = html + '<section id="area"></section>';
    clearTimeout(delay);
    delay = setTimeout(measure, 160);
  }
  function refresh() {
    if (years.indexOf(y) !== current) api.jump(years.indexOf(y));
    else {
      sync(current);
      api.paint(false);
    }
  }
  function measure() {
    if (m === 2 || !A || !B) return;
    let totals = [0, 0, 0],
      u = mask.canvas;
    u.width = 1400;
    u.height = 900;
    function sample(p) {
      mask.clearRect(0, 0, u.width, u.height);
      mask.save();
      mask.setTransform(20, 0, 0, -20, -100, 1100);
      mask.fill(p, "evenodd");
      mask.restore();
      return mask.getImageData(0, 0, u.width, u.height).data;
    }
    let a = sample(A),
      h = sample(B);
    for (let j = 0; j < 900; j++) {
      let weight = 30.91 * Math.cos(((55 - (j + 0.5) / 20) * Math.PI) / 180);
      for (let i = 4 * j * 1400 + 3; i < 4 * (j + 1) * 1400; i += 4) {
        let k = (a[i] > 127 ? 1 : 0) + (h[i] > 127 ? 2 : 0);
        if (k) totals[k - 1] += weight;
      }
    }
    $("area").innerHTML =
      "<h3>" +
      t("Estimated footprint", "Yaklaşık çizim alanı") +
      "</h3>" +
      [totals[0] + totals[2], totals[1] + totals[2], totals[2]]
        .map(
          (n, i) =>
            ["A", "B", "A ∩ B"][i] +
            " ≈ " +
            (Math.round(n / 100) * 100).toLocaleString(tr ? "tr" : "en") +
            " km²",
        )
        .join("<br>") +
      "<p><small>5–75°E · 10–55°N · 0.05° · " +
      t(
        "grid estimate, not sovereignty",
        "ızgara tahmini, egemenlik ölçüsü değil",
      ) +
      "</small></p>";
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    put("tour", "▶");
    $("badge").hidden = true;
  }
  function go(i) {
    stop();
    api.jump(i);
  }
  async function areaReady(){
    try{await api.moreAreas?.();return true}
    catch{$("studyInfo").textContent=t("Comparison unavailable. Try again.","Karşılaştırma yüklenemedi. Tekrar deneyin.");return false}
  }
  $("mode").onchange = async (e) => {
    if(e.target.selectedIndex===1 && !await areaReady()){$("mode").selectedIndex=m;return}
    stop();
    m = e.target.selectedIndex;
    if(m!==2){
      delta.set(false);logs.set(false);geo.terrain.set("");geo.story.close();
      enabled=Array(9).fill(false);space="research";spaces.render(space);api.politics(false);
      for(const input of $("layers").querySelectorAll("input"))input.checked=false;
    }
    if (m !== 2 && (y < 1299 || y > 1922)) y = 1453;
    refresh();
  };
  $("other").onchange = (e) => {
    b = 1299 + e.target.selectedIndex;
    refresh();
  };
  $("diff").onclick = () => {
    d = !d;
    refresh();
  };
  $("split").oninput = api.draw;
  $("lang").onclick = () => {
    tr = !tr;
    const u=new URL(location.href);
    u.pathname=new URL(tr?'./':'./en/',document.baseURI).pathname;
    u.searchParams.delete("lang");
    // Preserve relative map URLs when changing the visible language route.
    if(!document.querySelector("base")){
      const base=document.createElement("base");
      base.href=new URL("./",location.href).href;
      document.head.prepend(base);
    }else document.querySelector("base").href=document.baseURI;
    window.history.replaceState(null,"",u);
    ui();api.refreshEvidence();
  };
  $("layers").onchange = async () => {
    const turnoverInput=$("layers").querySelectorAll("input")[5];
    if(turnoverInput?.checked && !await areaReady()){turnoverInput.checked=false;return}
    $("geoPick").textContent = "";
    enabled = Array.from(
      $("layers").querySelectorAll("input"),
      (r) => r.checked,
    );
    if(!enabled[8]){delta.set(false);logs.set(false);geo.terrain.set("")}
    if(enabled[8]&&space==="explore"&&!pt)space="landscape";
    if((enabled[6]||enabled[7])&&space==="explore")space="networks";
    spaces.render(space);api.politics(enabled[8]||space==="networks");
    context();
    api.paint(false);
  };
  $("studyInfo").onclick = (e) => {
    if (e.target.dataset.y) go(years.indexOf(+e.target.dataset.y));
  };
  function searchPlace(explicit){
    const term=$("search").value.trim().toLowerCase().replaceAll("̇","");
    if(!term)return;
    const exact=local.find(term);
    if(exact)return visit(exact);
    const rows=sites.filter(r=>r[0].toLowerCase().replaceAll("̇","").split(" · ").some(s=>s===term||(explicit&&s.includes(term)))||r[0].toLowerCase().replaceAll("̇","")===term);
    if(rows.length===1)visit(rows[0].slice(1,3));
    else if(explicit){$("search").setCustomValidity(t("Choose a listed place.","Listeden bir yer seç."));$("search").reportValidity()}
  }
  $("search").oninput=()=>{$("search").setCustomValidity("");searchPlace(false)};
  $("search").onkeydown=e=>{if(e.key==="Enter")searchPlace(true)};
  $("tour").onclick = () => {
    api.stop();
    if (timer) return stop();
    let steps = films[$("film").selectedIndex],
      i = 0;
    pt = null;
    m = 2;
    put("tour", "Ⅱ");

    function tick() {
      if (i === steps.length) return stop();
      y = steps[i++];
      api.filmJump(years.indexOf(y));
      api.place(
        y === 1453 || y === 1326 ? 29 : 34,
        39,
        y === 1453 ? 15 : y > 1500 ? 58 : 33,
        0,
        0.45,
      );
      $("badge").hidden = false;
      put("badge", fmt(y) + " · " + (notes[y]?.[+tr] || ""));
    }
    timer = setInterval(tick, 3400);
    tick();
  };
  const url = () =>
    location.origin +
    location.pathname +
    "?" +
    new URLSearchParams({
      ...(geo.rivers.core?{bore:geo.rivers.core}:{}),
      lang: tr ? "tr" : "en",
      lab: 1,space,...spaces.params,then:local.other,night:+spaces.night,
      y,
      b,
      m,
      d: +d,
      x: api.camera()[0],
      v: api.camera()[1],
      z: api.camera()[2],
      az: api.camera()[3],
      tilt: api.camera()[4],
      ...(delta.open?{deltas:1,fromDelta:delta.base,core:delta.code}:{}),...(logs.open?{logs:1,sample:logs.sample}:{}),...geo.terrain.params(),mil:geo.mil, net:+geo.net, bands:+geo.bands, cores:+geo.rivers.showCores,
      layers: enabled.map(Number).join(""),
      cut: $("split").value,
      ...(geo.story.site<0?{}:{story:geo.story.site?"milet":"efes",step:geo.story.step+1}),
      ...(local.pair?{shoreDiff:1}:{}),
      ...(pt ? { p: pt.join(",") } : {}),
    });
  $("share").onclick = async () => {
    try {
      await navigator.clipboard.writeText(url());
      put("share", t("Copied", "Kopyalandı"));
    } catch {
      prompt("URL", url());
    }
  };
  const version=document.querySelector('meta[name="atlas-version"]')?.content||"20.11";
  function save(n, s) {
    let a = document.createElement("a");
    a.download = n;
    a.href = URL.createObjectURL(
      new Blob([s], { type: (n.endsWith(".csv")?"text/csv":"text/plain")+";charset=utf-8" }),
    );
    a.click();
  }
  $("cite").onclick = () =>
    save(
      "atlas.txt",
      "Anatolia Through Time (v"+version+"). " +
        new Date().toISOString().slice(0, 10) +
        "\n" +
        url() +
        "\n" +
        (local.report?local.report+"\n":"") +
        $("studyInfo").innerText +
        "\n" +
        Array.from($("studyInfo").querySelectorAll("a"), (a) => a.href).join(
          "\n",
        ),
    );
  $("csv").onclick = () =>
    save(
      "atlas.csv",
      pt
        ? "lon,lat,start,end,Cliopatria_or_modern_NaturalEarth,PA\n" +
            history
              .map((r) => [...pt, ...r].map((n) => JSON.stringify(n)).join(","))
              .join("\n")
        : "year,source,start,end,name\n" +
            world(y)
              .map((r) =>
                [
                  y,
                  y === 2026
                    ? "Natural Earth"
                    : r.n.endsWith("*")
                      ? "Atlas v5"
                      : "Cliopatria",
                  r.f,
                  r.h,
                  JSON.stringify(r.n),
                ].join(","),
              )
              .join("\n"),
    );

  let current = years.indexOf(y);
  function sync(i,preview=false) {
    if (i !== current) $("geoPick").textContent = "";
    current = i;
    y = years[i];
    clearTimeout(delay);
    if (open && (!preview || m!==2 || enabled[8])) refreshInfo();
    // atlas.update resets the sheet after sync, even if the coast model is cached.
    if(exampleFocus){
      const target=exampleFocus;exampleFocus=null;
      queueMicrotask(()=>{
        if(open&&space==="explore"&&pt===target.point&&y===target.year)focusPilot();
      });
    }
  }
  if (q.has("layers"))
    enabled = Array.from({length:9},(_,i)=>q.get("layers")[i]==="1");
  $("split").value = q.get("cut") || 50;
  if (pt && (!pt.every(Number.isFinite) || pt.length !== 2)) pt = null;
  if(q.has("terrain")||q.has("story")||q.get("space")==="landscape")enabled[8]=true;
  const spaces=workspace(t,q,name=>{
    if(!name){api.paint(false);api.draw();return}
    stop();api.stop();open=true;space=name;m=2;pt=null;local.clearPair();
    delta.set(false);logs.set(false);geo.story.close();geo.terrain.set("");
    $("geoPick").textContent="";
    enabled=Array(9).fill(false);
    if(name==="landscape")enabled[8]=true;
    if(name==="networks"){if(y>=-27&&y<=395)enabled[6]=true;else if(y>=1201&&y<=1300)enabled[7]=true;}
    if(name==="research"){delta.set(true);enabled[8]=true;geo.rivers.enableCores()}
    ui();
    if(name==="explore")api.place(34,39,32,0,.25);
    if(name==="landscape"||name==="research")api.place(27.33,37.75,1.28,0,.18);
    if(name==="networks")api.place(33,39,17,0,.16);
    document.querySelector("aside").classList.remove("fold","tall");
  });
  let space=spaces.names.includes(q.get("space"))?q.get("space"):
    enabled[8]?"landscape":enabled[6]||enabled[7]?"networks":m!==2?"research":"explore";
  if(q.has("space"))open=true;
  const export19=document.createElement("button");
  export19.textContent="PNG ↓";
  $("share").after(export19);
  const note1878=document.createElement("a");
  note1878.href=new URL("src/1878.html",document.baseURI).href;
  note1878.style.cssText="display:block;padding:10px 4px;color:inherit;font-size:14px;text-decoration:underline";
  const label1878=()=>note1878.textContent=t("1878 · Why do the areas differ?","1878 · Alanlar neden farklı?");
  label1878();$("lang").addEventListener("click",label1878);
  $("share").parentElement.after(note1878);
  const capture=()=>snapshot(api,t("Anatolia Through Time","Anadolu Zaman Atlası")+" · "+fmt(y),[
    t("Approximate map • V"+version+" • Centre ","Yaklaşık harita • V"+version+" • Merkez ")+api.camera().slice(0,2).map(n=>n.toFixed(4)).join(", "),
    compare()&&[$("pair").textContent,$("swatch").textContent].join(" · "),
    enabled[8]&&$("phase").textContent,
    enabled[8]&&"Stock et al. · 10.1002/esp.3914 / Herda et al. · PDIA 2016",
    geo.story.site>=0&&geo.story.step===4&&"Contains modified Copernicus Sentinel data 2025",
    (enabled[6]||enabled[7])&&$("geoNote").innerText.slice(0,100),
    geo.terrain.enabled()&&(geo.terrain.site==="efes"?"Copernicus GLO-30":"Pléiades · Miletgrabung"),
    "Natural Earth · Mapzen · Cliopatria (10.1038/s41597-025-04516-9) · Padişahlar Atlası (10.5281/zenodo.24258905)",
    "github.com/Sicilyali/anadolu-zaman-atlasi/tree/v20-next"
  ]);
  export19.onclick=()=>capture().save();
  const pairButton=document.createElement("button");
  pairButton.type="button";
  let first=null;
  function pairLabel(){
    pairButton.textContent=first?"B → PNG":"A + B";
    pairButton.title=first?t("Save both dates or click again in the same year to cancel","İki tarihi kaydet veya aynı yılda tekrar basarak iptal et"):t("Capture A, change year, then capture B","A’yı al, yılı değiştir, B’yi al");
    pairButton.setAttribute("aria-label",pairButton.title);
  }
  pairLabel();
  $("lang").addEventListener("click",pairLabel);
  export19.after(pairButton);
  if(window===parent){
    const twin=document.createElement("button");
    twin.id="twinLaunch";
    const label=()=>twin.textContent=t("Dual map · A4","Çift harita · A4");
    label();$("lang").addEventListener("click",label);
    twin.style.cssText="width:100%;margin:4px 0;min-height:44px";
    $("share").parentElement.append(twin);
    $("share").parentElement.style.flexWrap="wrap";
    twin.onclick=async()=>{
      api.stop();twin.disabled=true;
      try{
        const {openPair}=await import(new URL("src/twin.js?v=20.12",document.baseURI).href);
        openPair({years,fmt,t,y,camera:api.camera(),lang:tr?"tr":"en"});
      }catch{alert(t("Could not load comparison","Karşılaştırma yüklenemedi"))}
      finally{twin.disabled=false}
    };
  }
  pairButton.onclick=()=>{
    if(!first){first={year:y,frame:capture(),camera:api.camera()};pairLabel();return}
    if(y!==first.year){
      if(api.camera().some((n,i)=>Math.abs(n-first.camera[i])>1e-5)&&
        !confirm(t("Camera changed. Save different views?","Kamera değişti. Farklı görünümler kaydedilsin mi?")))return;
      capture().save(first.frame);
    }
    first=null;pairLabel();
  };
  const local=pilot({q,t,fmt,link,years,owners,onAction(action,value){
    if(action==="shoreCsv"){save(value.name+"-phases.csv",value.csv());return}
    if(action==="change"||action==="phase"){
      if(!enabled[8]){
        enabled[8]=true;api.politics(true);
        const input=$("layers").querySelectorAll("input")[8];if(input)input.checked=true;
      }
      if(action==="phase"&&value!==y)go(years.indexOf(value));
      else{context();api.paint(false)}
      if(action==="phase")focusPilot();
      return;
    }
    if(action==="year"){go(years.indexOf(value));return}
    if(action==="coast"){local.clearPair();enabled[8]=!enabled[8];ui();focusPilot();return}
    if(action==="story"){chapter(value,0);return}
    if(action==="swap"){local.other=y;go(years.indexOf(value));return}
    if(action==="example"){
      // Shore cards belong to Explore. Stop any scheduled chapter before rendering the point.
      if(space==="stories"){
        geo.story.close();space="explore";$("geoPick").textContent="";
      }
      visit(value.xy,true);
      exampleFocus={point:pt,year:value.years[0]};
      go(years.indexOf(value.years[0]));return;
    }
    if(action==="visit"){visit(value);return}
    const was=local.pair,wasRegional=local.regionalMilet;
    context();
    if(was||local.pair||wasRegional!==local.regionalMilet)api.paint(false);
  }});
  function focusPilot(){
    const pane=document.querySelector("aside"),card=$("shoreHistory");
    queuedPoint=card?null:pt;
    const small=matchMedia("(max-width:850px),(max-height:580px)").matches;
    pane.scrollTop=Math.max(0,(card||$("past19")).offsetTop-(small?94:62));
  }
  function visit(coords,example=false){
    $("search").blur();stop();api.stop();
    if(!example)local.clearPair();
    pt=[...coords];
    if(space==="explore"){
      enabled=Array(9).fill(false);enabled[8]=local.near(pt);ui();
    }else refreshInfo();
    api.place(pt[0],pt[1]-(example && innerWidth<=850 ? .042 : 0),.24,0,.12);
    const pane=document.querySelector("aside");pane.classList.remove("fold");pane.scrollTop=0;
    if(space==="explore")focusPilot();
  }
  const logs=evidence(t,fmt,link);
  const delta=dashboard(t,fmt,link,q);
  const geo = landscape({delta,ready:()=>{context();if(local.pair||local.regionalMilet)api.paint(false)},
    state: () => ({
      enabled,y,open,compare:compare(),
      pointPair:space==="explore"&&pt&&enabled[8]?local.pair:null,
      regional:space==="explore"&&pt&&enabled[8]&&!!local.regionalMilet
    }),
    api,
    t,
    link,
    fmt,
  });
  if(delta.open){geo.terrain.set("");logs.set(false)}
  if(delta.open||logs.open){enabled[8]=true;geo.rivers.enableCores()}
  $("geoNote").onclick = (ev) => {
    if (ev.target.dataset.hydro) {
      stop();
      geo.rivers.choose(ev.target.dataset.hydro);
      return;
    }
    if (ev.target.dataset.era) {
      stop();
      api.jump(years.indexOf(+ev.target.dataset.era));
    }
  };
  function chapter(i,n){
    if(![0,1].includes(i)||!Number.isInteger(n)||n<0||n>4)return;
    stop();api.stop();m=2;pt=null;
    enabled=Array.from({length:9},(_,j)=>j===8);
    logs.set(false);delta.set(false);space="stories";geo.terrain.set("");y=geo.story.view(i,n);
    ui();
    const view=i?[[27.28,37.53,.11],[27.32,37.59,.42],[27.33,37.605,.6],[27.28,37.53,.14],[27.33,37.605,.64]][n]:
     [[27.35,37.95,.14],[27.33,37.945,.055],[27.33,37.945,.036],[27.31,37.96,.18],[27.33,37.965,.245]][n];
    api.place(...view,0,.12);
    geo.story.card.parentElement.scrollTop=0;
  }
  geo.story.card.onclick=ev=>{
    if(ev.target.dataset.auto){geo.story.toggle();return}
    const delta=ev.target.dataset.step;
    if(delta==null)return;
    if(+delta)chapter(geo.story.site,geo.story.step+Number(delta));
    else {geo.story.close();geo.ui();api.paint(false)}
  };
  $("geo8").onchange=ev=>{
    if(["base17","core17"].includes(ev.target.id)){
      delta.change(ev.target.id,ev.target.value);context();api.paint(false);
    }
  };
  $("geo8").onclick = (ev) => {
    const id=ev.target.dataset.delta;
    if(id){
      if(id==="toggle"&&delta.open){delta.set(false);context();api.paint(false);return}
      stop();api.stop();logs.set(false);geo.story.close();geo.terrain.set("");geo.rivers.enableCores();
      delta.set(true);m=2;pt=null;$("geoPick").textContent="";
      enabled=Array.from({length:9},(_,j)=>j===8);
      ui();api.place(...(id==="ef"?[27.32,37.973,.27]:id==="mi"?[27.35,37.61,.64]:[27.33,37.75,1.28]),0,.18);
      return;
    }
    if(!ev.target.closest("button"))return;
    delta.set(false);
    if(ev.target.dataset.logtoggle||ev.target.dataset.logfocus){
      if(logs.open&&!ev.target.dataset.logfocus){logs.set(false);context();return}
      logs.set(true);
      stop();api.stop();geo.story.close();geo.terrain.set("");geo.rivers.enableCores();
      m=2;pt=null;$("geoPick").textContent="";
      enabled=Array.from({length:9},(_,j)=>j===8);
      if(!ev.target.dataset.logfocus)y=395;
      ui();api.place(27.329,37.9446,.026,0,.18);
      return;
    }
    logs.set(false);
    if(ev.target.dataset.story!=null)return chapter(+ev.target.dataset.story,0);
    geo.story.close();
    const terrain=ev.target.dataset.terrain;
    geo.terrain.set(terrain||"");
    if(terrain){space="landscape";
      stop();api.stop();m=2;pt=null;
      enabled=Array.from({length:9},(_,j)=>j===8);
      $("geoPick").textContent="";ui();
      api.focusTerrain(...(terrain==="milet"?[27.273,37.528,.054]:[27.33,37.95,.165]),0,.65);
      return;
    }
    if (ev.target.dataset.focus == null) return;
    let i = +ev.target.dataset.focus;space=i<2?"landscape":"networks";
    stop();
    api.stop();
    m = 2;
    pt = null;
    $("geoPick").textContent = "";
    enabled = Array.from({ length: 9 }, (_, j) => j === [8, 8, 6, 7][i]);
    let [lon, lat, size, era] = [
      [27.331, 37.965, 0.248, 200],
      [27.33, 37.605, 0.72, 395],
      [29.1, 38.47, 6.9, 200],
      [35.35, 38.75, 16, 1237],
    ][i];
    y = era;
    ui();
    api.place(lon, lat, size, 0, 0.16);
  };
  await globalThis.scheduler?.yield?.();
  ui();
  return {
    local: () => open && enabled[8] && api.camera()[2] < 1.4 && !compare(),
    halt: stop,
    english: () => !tr,
    heat: () => open && enabled[5],
    initial: current,
    plainSurface:()=>space==="explore"&&m===2&&!pt&&!enabled.slice(4).some(Boolean)&&!geo.terrain.enabled(),
    sync,
    overlay,
    landscape: geo.paint,
    relief:geo.terrain,
    water: (x,y)=>!geo.terrain.enabled()&&geo.water(x,y),
    hydrology: () => open && enabled[8],
    markers,
    compare,
    split,
    fraction: () => +$("split").value / 100,
    point(a, h, sx, sy) {
      if (!open) return false;
      stop();
      api.stop();
      if (space!=="explore"&&geo.rivers.click(sx, sy)) {
        const pane = document.querySelector("aside");
        // Stories hides geoPick. Reveal the selected feature without moving the map.
        if(space==="stories"){
          geo.story.close();space="landscape";ui();
        }
        pane.classList.remove("fold");
        const pick=$("geoPick");
        pane.scrollTop=Math.max(0,pick.getBoundingClientRect().top-pane.getBoundingClientRect().top+pane.scrollTop-94);
        return true;
      }
      const hadPair=local.pair,wasRegional=local.regionalMilet;
      pt = [a, h];
      if(!geo.terrain.inspect(a,h))geo.nearest(a, h);
      refreshInfo();
      document.querySelector("aside").classList.remove("fold");
      document.querySelector("aside").scrollTop = 0;
      if(space==="explore")focusPilot();
      if(hadPair||local.pair||wasRegional!==local.regionalMilet)api.paint(false);
      api.draw();
      return true;
    },
    initialCamera: q.has("x") && [x,v,z].every(Number.isFinite) && !q.has("story")
      ? [x,v,z,Number.isFinite(+q.get("az"))?+q.get("az"):0,
         q.get("tilt")?.trim() && Number.isFinite(+q.get("tilt"))?+q.get("tilt"):0.35]
      : null,
    restore() {
      if(pt&&space==="explore"){
        document.querySelector("aside").classList.remove("fold");
        focusPilot();
      }
      if(["efes","milet"].includes(q.get("story")))return chapter(+(q.get("story")==="milet"),Number(q.get("step")||1)-1);
    },
  };
}
