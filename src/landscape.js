import {transitions,waterAlpha} from "./deltas.js?v=19";
import {relief,display,ocean,theme} from "./terrain.js?v=19.2";
import {guide} from "./guide.js?v=19";
import { waterways } from "./harbours.js?v=19";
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
export function landscape({ state, api, t, link, fmt, delta, ready }) {
  const at = (id) => document.getElementById(id);
  const story=guide(api,t,fmt), hidden=new Set();
  const classes=["Certain","Conjectured","Hypothetical"], colors=["#fff0b8","#ffab76","#e2acff"];
  at("geoNote").addEventListener("change",ev=>{
    const c=ev.target.dataset.road;
    if(!classes.includes(c))return;
    if(ev.target.checked)hidden.delete(c);else hidden.add(c);
    at("geoPick").textContent="";
    api.paint(false);
  });
  const backs = [
    ["milet", 26.71875, 37.996163, 1.230469, 0.695887],
    ["efes", 26.982422, 38.134557, 0.615234, 0.346475],
  ].map(([name, ...box]) => {
    const im = new Image(),entry=[null,...box];
    im.onload = async () => {
      entry[0]=await display(im,"regional");if (state().enabled[8]) api.paint(false);
    };
    entry.load=()=>{if(!im.src)im.src="./"+name+"-base.webp"};return entry;
  });

  // Filter consistently across paths, stops, hits, legends and loading.
  function active(i) {
    const { open, enabled, y } = state();
    return (
      open &&
      !!enabled[i] &&
      (i === 6 ? y >= -27 && y <= 395 : i === 7 ? y >= 1201 && y <= 1300 : true)
    );
  }
  let bands=new URLSearchParams(location.search).get("bands")==="1";
  at("geoNote").addEventListener("change",ev=>{
    if(ev.target.id!=="bands")return;
    bands=ev.target.checked;if(bands)seas.forEach(s=>s.load());
    api.paint(false);
  });
  const query=new URLSearchParams(location.search);
  const choices=["off","auto","MaxTrans","Archaic","Imperial","candidate"];
  let selected=choices.includes(query.get("mil"))?query.get("mil"):"off";
  let network=query.get("net")==="1", dataset=null;
  const period=()=>selected!=="auto"?selected:state().y===-560?"Archaic":state().y===200?"Imperial":state().y===395?"candidate":"off";
  const stamp=document.createElement("div");
  stamp.style.cssText="color:#ffc6dc;font-size:12px;font-weight:600";
  at("guide").append(stamp);
  function milControl(){
    const labels=[t("Off","Kapalı"),t("By year","Yıla göre"),t("Early Bronze ≈ 2500 BCE","İlk Tunç ≈ MÖ 2500"),t("Archaic","Arkaik"),t("Roman Imperial","Roma İmparatorluk"),t("Trial front ≈ 300 CE","Deneme cephesi ≈ MS 300")];
    const current=period();
    stamp.textContent=!active(8)||(!network&&selected==="off")?"":dataset===false?t("Layer unavailable","Katman yüklenemedi"):!dataset?"…":
      (selected==="off"?"":(current==="off"?t("No comparison for this year","Bu yıl için karşılaştırma yok"):t("Comparison · ","Karşılaştırma · ")+labels[choices.indexOf(current)]))+
      (network?t(" + DAI survey network"," + DAI ölçüm ağı"):"");
    return '<div style="margin-bottom:10px"><label>'+t("Miletus · comparison","Milet · karşılaştırma")+
      '<select id="mil">'+choices.map((v,i)=>'<option value="'+v+'" '+(selected===v?'selected':'')+'>'+labels[i]+'</option>').join("")+'</select></label>'+
      '<label><input type="checkbox" id="net" '+(network?'checked':'')+'> '+t("108 survey marks","108 sabit nokta")+'</label>'+
      '<div class="row"><button data-mil="town">'+t("Peninsula","Yarımada")+'</button><button data-mil="region">'+t("Gulf","Körfez")+'</button></div><small>'+
      t("Local frame · sand and blue, pink shore. Dashed · trial only. ","Yerel çerçeve · kum rengi kara, mavi su, pembe kıyı. Kesikli çizgi denemedir. ")+
      link("Miletgrabung · CC BY","https://www.miletgrabung.uni-hamburg.de/en/material/karten.html")+'</small></div>';
  }
  let requested=false;
  function requestSurvey(){
  if(requested||(!network&&selected==="off"))return;requested=true;
  fetch("./milet.geojson?v=16").then(r=>r.json()).then(d=>{
    dataset=Object.fromEntries(d.features.map(r=>[r.properties.name,r.geometry]));
    milControl();if(active(8))api.paint(false);
  }).catch(()=>{dataset=false;milControl()});
  }
  at("geoNote").addEventListener("change",ev=>{
    if(ev.target.id==="mil")selected=ev.target.value;
    else if(ev.target.id==="net")network=ev.target.checked;
    else return;
    requestSurvey();milControl();api.paint(false);
  });
  at("geoNote").addEventListener("click",ev=>{
    if(ev.target.dataset.mil)api.place(...(ev.target.dataset.mil==="town"?[27.272,37.528,.06]:[27.33,37.56,.27]),0,0);
  });
  const terrain=relief(api,t,active,ui);
  // The controls are rebuilt on date change. Delegate without preloading both sites.
  for(const event of ["focusin","pointerover","pointerdown"]){
    at("geo8").addEventListener(event,e=>{
      const id=e.target.closest("[data-terrain]")?.dataset.terrain;
      if(id==="efes"||id==="milet")terrain.warm(id);
    });
  }
  const seas = [
    [ef, "efes", 27.20214843, 38.03169723, 0.230026105, 0.10827344],
    [mi, "milet", 27.10327156, 37.76782508, 0.50811778, 0.315323797],
  ].map(([list, name, x, n, w, h]) => {
    const im = new Image(),
      canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d", { willReadFrequently: true });
    const strip=new Image();
    let failed=false,cell;
    const dates=[...list.map(f=>f[0]),2026];
    const contains=([a,b])=>a>=x&&a<x+w&&b<=n&&b>n-h;
    im.onerror=()=>{failed=true;ready()};
    strip.onerror=()=>{cell=null;ready()};
    strip.onload=()=>{
      cell=null;ready();
      if(active(8)&&bands)api.paint(false);
    };

    let night,alpha,
      index = -1,
      W,
      H;
    im.onload = () => {
      W = canvas.width = im.width;
      H = canvas.height = im.height / (list.length + 1);
      ready();
      if (active(8)) api.paint(false);
    };
    function load(point=false){
      if(!im.src)im.src = "./" + name + "-sea.png?v=16";
      if((bands||point)&&!strip.src)strip.src="./"+name+"-bands.png?v=16";
    }
    const diff=transitions(im,dates,n,w,h);
    // Read a single cell in each unmodified image strip. Never sample
    // faded pixels, the satellite composite or the Miletus overlay.
    function profile(pt){
      if(!contains(pt))return null;
      load(true);
      if(!W)return {name,status:failed?"error":"loading"};
      const col=Math.floor((pt[0]-x)*W/w),row=Math.floor((n-pt[1])*H/h);
      if(row<0||row>=H||col<0||col>=W)return null;
      if(cell?.col===col&&cell.row===row)return cell;
      const count=dates.length;
      const hasBand=strip.naturalWidth===W && strip.naturalHeight===H*(count-1);
      const pixel=document.createElement("canvas");
      pixel.width=2;pixel.height=count;
      const g=pixel.getContext("2d",{willReadFrequently:true});
      g.imageSmoothingEnabled=false;
      for(let k=0;k<count;k++){
        g.drawImage(im,col,row+k*H,1,1,0,k,1,1);
        if(hasBand&&k<count-1)g.drawImage(strip,col,row+k*H,1,1,1,k,1,1);
      }
      const data=g.getImageData(0,0,2,count).data;
      const phases=dates.map((year,k)=>({
        year,water:waterAlpha(data[k*8+3]),
        band:k===count-1?"modern":!hasBand?"unknown":
          ({0:"outside",90:"change",118:"registration",175:"edge"})[data[k*8+7]]||"unknown"
      }));
      return cell={name,col,row,phases,status:"ready",bands:hasBand};
    }
    function select(y) {
      if (!W) return false;
      let f = stage(list, y),
        next = f ? list.indexOf(f) : list.length;
      const dark=theme();
      if (next === index&&night===dark) return true;
      night=dark;
      index = next;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(im, 0, index * H, W, H, 0, 0, W, H);
      alpha = ctx.getImageData(0, 0, W, H).data;
      {
        ctx.globalCompositeOperation="source-in";
        ctx.fillStyle="rgb("+ocean().join(",")+")";
        ctx.fillRect(0,0,W,H);
      }
      let edge = ctx.createLinearGradient(0, 0, W, 0);
      for (let [a, b] of [
        [0, 0],
        [0.07, 1],
        [0.93, 1],
        [1, 0],
      ])
        edge.addColorStop(a, "rgba(0,0,0," + b + ")");
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, W, H);
      edge = ctx.createLinearGradient(0, 0, 0, H);
      for (let [a, b] of [
        [0, 0],
        [0.09, 1],
        [0.93, 1],
        [1, 0],
      ])
        edge.addColorStop(a, "rgba(0,0,0," + b + ")");
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      return true;
    }
    return {
      diff,load,contains,profile,
      sample(pt,year){
        return profile(pt)?.phases?.findLast(p=>p.year<=year)??null;
      },
      render(g, y) {
        if(delta.open&&y<list[0][0])return;
        if (!select(y)) return;
        g.save();
        g.scale(1, -1);
        g.imageSmoothingQuality = "high";
        g.drawImage(canvas, x, -n, w, h);
        const pair=state().pointPair;
        const change=delta.open?diff(delta.base,y):pair?.name===name&&diff(y,pair.other);
        if(change)g.drawImage(change.canvas,x,-n,w,h);
        if(bands && index>=0 && index<list.length && strip.naturalWidth){
          g.drawImage(strip,0,index*H,W,H,x,-n,w,h);
        }
        g.restore();
      },
      water(a, b) {
        if (!alpha || a < x || a >= x + w || b > n || b <= n - h) return false;
        return (
          alpha[
            4 *
              (Math.floor(((a - x) * W) / w) +
                W * Math.floor(((n - b) * H) / h)) +
              3
          ] > 127
        );
      },
    };
  });
  function water(a, b) {
    return active(8) && seas.some((sea) => sea.water(a, b));
  }
  const title = (_,k) => k==null?t("No earlier record","Önceki kayıt yok"):
    "≈ "+(k>0?t(k+" CE","MS "+k):fmt(k));
  const rivers = waterways({
    state,
    api,
    t,
    link,
    active,
    phase: (i, y) => {
      const l = i ? mi : ef;
      return y === 2026 ? l.length : l.indexOf(stage(l, y));
    },
  });
  function ui() {
    if(active(8)){requestSurvey();seas.forEach(s=>s.load())}
    const { enabled: e, y, open } = state();
    story.render(y,active(8),[ef,mi].map((l,i)=>y===2026?t("Modern","Günümüz"):title(i,stage(l,y)?.[0])));
    const pair=state().pointPair;
    if(pair&&active(8))at("phase").textContent=pair.caption;
    const topo=terrain.ui();
    stamp.hidden=terrain.enabled()||state().regional||!!pair;
    if(terrain.enabled())at("phase").textContent=t("Historical markers · ","Tarihsel işaretler · ")+fmt(y)+t(" / fixed terrain"," / sabit topoğrafya");
    if (!open) return;
    if (active(6) && !loading && !failed)
      load(() => {
        ui();
        api.paint(false);
      });
    at("geo8").innerHTML =
      '<div class="row">' +
      [t("Ephesus","Efes"), t("Miletus","Milet"), t("Roman roads", "Roma yolları"), t("Trade", "Ticaret")]
        .map((n, i) => '<button data-focus="' + i + '">' + n + "</button>")
        .join("") +
      '</div><div class="row"><button data-story="0">'+t("Ephesus story","Efes hikâyesi")+'</button><button data-story="1">'+t("Miletus story","Milet hikâyesi")+'</button></div>';
    at("geo8").insertAdjacentHTML("beforeend",'<div class="row"><button data-terrain="milet">'+t("Miletus 3D","Milet 3B")+'</button><button data-terrain="efes">'+t("Ephesus 3D","Efes 3B")+'</button></div>');
    let s = "";
    if (e[8]) {
      s +=
        '<b style="color:#6ff4f7">' +
        t("Changing coastlines", "Değişen kıyılar") +
        "</b>";
      for (let [i, l] of [ef, mi].entries()) {
        let f = stage(l, y);
        s +=
          "<div>" +
          (i ? t("Miletus","Milet") : t("Ephesus","Efes")) +
          " · " +
          (y === 2026 ? t("Modern", "Günümüz") : title(i, f?.[0])) +
          "</div>";
      }
      s +=
        "<small>" +
        t(
          "Blue shows estimated water. As the delta advances, land replaces water. Modern relief, discrete source phases.",
          "Mavi alan yaklaşık su yüzeyi. Tarih ilerledikçe delta denizi doldurur. Güncel rölyef üzerinde son kaynak evresi gösterilir.",
        ) +
        '</small><div class="row">' +
        [
          -1300, -700, -560, -323, -89, 200, 395, 600, 900, 1025, 1237, 1453,
          1517, 1699, 2026,
        ]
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
    if(e[8]){
      s='<div style="padding:7px 0"><label><input type="checkbox" id="bands" '+(bands?'checked':'')+'> '+t("Shoreline uncertainty","Kıyı belirsizliği")+'</label><br><small>'+
        (y===2026?t("Modern view • no historical band","Günümüz • tarihsel kuşak yok"):t("Gold · grid edge and change between phases. Not a confidence interval.","Sarı · hücre sınırı ve evreler arası değişim. İstatistiksel güven aralığı vermez."))+
        (y>=300&&y<1000?t(" Purple · Miletus east sector ±811 m registration scenario."," Mor · Milet doğu kesimi ±811 m konum hatası senaryosu."):"")+
        '</small></div>'+milControl()+rivers.inventory()+s+rivers.ui();
    }
    if (active(6))
      s +=
        '<p style="color:#ffc59d">' +
        link("Itiner-e", "https://doi.org/10.5281/zenodo.17122148") +
        " · " +
        (roman.length || (failed ? t("Load error", "Yüklenemedi") : "…")) +
        "<br>" +
        classes.map((c,i)=>'<label style="display:block;color:'+colors[i]+'"><input type=checkbox data-road="'+c+'" '+(hidden.has(c)?'':'checked')+'> <span style="display:inline-block;width:32px;border-top:3px '+['solid','dashed','dotted'][i]+'"></span> '+t(c,['Kesin','Tahmini','Varsayımsal'][i])+' · '+roman.filter(o=>o.row[3]===c).length+'</label>').join("")+
        t("Route confidence, not exact year of use.","Güven sınıfı güzergâha aittir. Kullanım yılı kesin değildir.")+
        "</p>";
    if (active(7))
      s +=
        '<p style="color:#ffdc70">' +
        link(
          t("Seljuk trade corridors", "Selçuklu ticaret koridorları"),
          "https://open.metu.edu.tr/bitstream/handle/11511/14191/index.pdf#page=122",
        ) +
        " · XIII<br>" +
        trade.map((a) => a[0]).join("<br>") +
        "</p>";
    if (e[6] && !active(6))
      s +=
        "<p>" +
        t(
          "Roman roads hidden · 27 BCE–395 CE",
          "Roma yolları gizli · MÖ 27–MS 395",
        ) +
        "</p>";
    if (e[7] && !active(7))
      s +=
        "<p>" +
        t(
          "Seljuk routes hidden · 1201–1300",
          "Selçuklu yolları gizli · 1201–1300",
        ) +
        "</p>";
    if (active(6) || active(7))
      s +=
        "<small>" +
        t(
          "Period overview. Tap a line. Gold routes are approximate links between known stops.",
          "Ağ dönem genelini gösterir. Çizgiye dokun. Sarı rotalar belgeli duraklar arasındaki yaklaşık bağlantılardır.",
        ) +
        "</small>";
    at("geoNote").innerHTML = terrain.enabled()?topo+rivers.inventory()+rivers.ui():s;
  }
  function nearest(a, b) {
    let { enabled: e } = state(),
      dist = Math.min(0.14, api.camera()[2] * 0.018),
      found;
    for (let group of [active(6) ? roman : [], active(7) ? caravans : []])
      for (let {
        row,
        bounds: [l, d, r, u],
      } of group) {
        if(hidden.has(row[3]))continue;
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
      for(const back of backs){
        const [im,x,n,w,h]=back;
        // Test the entire padded texture, not the current viewport.
        if(x+w<box.x || x>box.x+box.w || n<box.y-box.h || n-h>box.y)continue;
        if(im)g.drawImage(im(),x,-n,w,h);
        else back.load();
      }
      g.restore();
    }
    if(terrain.enabled())terrain.paint(g,S,box);
    else if (e[8]) for (const sea of seas) sea.render(g, y);
    for (let group of [active(6) ? roman : [], active(7) ? caravans : []])
      for (let {
        p,
        row,
        bounds: [l, d, r, u],
      } of group) {
        if(hidden.has(row[3]))continue;
        if (r < box.x || l > box.x + box.w || u < box.y - box.h || d > box.y)
          continue;
        let tr = row.length === 2,
          w = tr ? 2.7 : S < 50 ? 1.25 : 2.4,
          dash = tr
            ? [9, 3, 2, 3]
            : row[3] === "Certain"
              ? []
              : row[3] === "Conjectured"
                ? [9, 6]
                : [0.5, 6];
        stroke(p, "#0c1a2bca", w + 1.75, dash);
        stroke(p, tr ? "#ffdf66" : colors[classes.indexOf(row[3])], w, dash);
      }
    rivers.paint(g, S);
    story.satellite(g);
    if(!delta.open&&!state().regional&&!state().pointPair&&active(8)&&dataset&&api.camera()[2]<3&&!terrain.enabled()){
      const key=period(),geo=dataset[key];
      if(geo){
        const water=dataset[key+"Water"];
        if(water){
          g.save();
          const frame=new Path2D();
          frame.rect(27.2456,37.51325,.0497,.02915);
          g.clip(frame);
          g.fillStyle="#ab9063";
          g.fill(frame);
          const fill=new Path2D();
          for(const poly of water.type==="Polygon"?[water.coordinates]:water.coordinates){
            for(const ring of poly){
              fill.moveTo(...ring[0]);
              for(const point of ring.slice(1))fill.lineTo(...point);
              fill.closePath();
            }
          }
          g.fillStyle="#146080";g.fill(fill,"evenodd");
          stroke(frame,"#fae9be",2,[6,4]);
          g.restore();
        }
        const line=new Path2D(),dash=key==="candidate"?[9,6]:[];
        for(const coords of geo.type==="LineString"?[geo.coordinates]:geo.coordinates){
          line.moveTo(...coords[0]);
          for(const point of coords.slice(1))line.lineTo(...point);
        }
        stroke(line,"#27152f",5,dash);
        stroke(line,"#ff90ba",2.6,dash);
      }
      if(network){
        g.fillStyle="#eeff83";g.strokeStyle="#14202b";g.lineWidth=1/S;g.setLineDash([]);
        for(const [x,y] of dataset.network.coordinates){
          g.beginPath();g.rect(x-2.5/S,y-2.5/S,5/S,5/S);g.fill();g.stroke();
        }
      }
    }
    g.restore();
  }
  return { seas, terrain, get mil(){return selected},get net(){return network}, get bands(){return bands}, story, ui, nearest, paint, active, water, rivers };
}
