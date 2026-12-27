import channels from "./channels.js?v=12";
// Intervals are display bins, not measured foundation or abandonment dates.
const entries = [
  [
    0,
    -700,
    -500,
    27.362,
    37.949,
    "Kutsal Liman ?",
    "Sacred Harbour ?",
    "Ayasoluk’un batısında, Artemision yakınında olası bir çıkarma yeri.",
    "Possible landing west of Ayasoluk near the Artemision.",
  ],
  [
    0,
    -499,
    -334,
    27.349,
    37.947,
    "Koressos",
    "Koressos",
    "Koressos tepesinin kuzeyindeki liman bölgesi.",
    "Harbour area north of Koressos hill.",
  ],
  [
    0,
    -333,
    -31,
    27.337,
    37.942,
    "Helenistik liman ?",
    "Hellenistic harbour ?",
    "Panayırdağ’ın batısında önerilen konum.",
    "Proposed location west of Panayırdağ.",
  ],
  [
    0,
    -30,
    650,
    27.331732,
    37.944755,
    "Roma limanı",
    "Roman harbour",
    "Sığlaşan havza tarandı. Liman kanalı özellikle 3–5. yüzyıllarda kullanıldı.",
    "The silting basin was dredged. The harbour canal was in use especially in the 3rd–5th centuries.",
  ],
  [
    0,
    651,
    1199,
    27.301,
    37.936,
    "Çanakgöl",
    "Çanakgöl",
    "Arvalya Vadisi’nin batısındaki Bizans liman alanı.",
    "Byzantine harbour area west of the Arvalya valley.",
  ],
  [
    0,
    1200,
    1500,
    27.289,
    37.936,
    "Geç Bizans iskelesi",
    "Late Byzantine landing",
    "Çanakgöl’ün batısında, Osmanlı döneminde de kullanılan iskele bölgesi.",
    "Landing area west of Çanakgöl, also used in the Ottoman period.",
  ],
  [
    0,
    1501,
    1650,
    27.289,
    37.936,
    "Osmanlı iskelesi",
    "Ottoman landing",
    "Geç Bizans limanının batı kıyısındaki iskele alanı. Kullanımın bitiş tarihi belirsiz.",
    "Landing in the late Byzantine port area. The end of use is uncertain.",
  ],
  [
    1,
    -700,
    -334,
    27.274,
    37.525,
    "Athena Koyu",
    "Athena cove",
    "Athena Tapınağı’nın kuzeyindeki küçük liman koyu.",
    "Small harbour inlet north of the Temple of Athena.",
  ],
  [
    1,
    -700,
    600,
    27.28,
    37.532,
    "Aslanlı Liman",
    "Lion Harbour",
    "Kale Tepe ile Humei Tepe arasındaki doğal koy erken Bizans döneminde kısmen doldu.",
    "The inlet between Kale Tepe and Humei Tepe partly silted up in early Byzantine times.",
  ],
  [
    1,
    100,
    300,
    27.285,
    37.533,
    "Humei Tepe",
    "Humei Tepe",
    "MS 131 tarihli yazıt ticari denizciliğe işaret eder.",
    "An inscription dated 131 CE attests to commercial shipping.",
  ],
  [
    1,
    601,
    1292,
    27.28,
    37.532,
    "Milet liman bölgesi",
    "Milesian waterfront",
    "Milet 11. yüzyılda hâlâ bir limandı. Hangi havzanın kullanıldığı belirsiz.",
    "Miletus was still a port in the 11th century. The active basin is uncertain.",
  ],
  [
    1,
    1293,
    1499,
    27.282,
    37.531,
    "Palatia · Balat",
    "Palatia · Balat",
    "14. yüzyılda limanlar donanmalara ve ticarete hizmet etti. İskele konumu yaklaşık.",
    "The ports served fleets and traders in the 14th century. Approximate location.",
  ],
  [
    1,
    1500,
    1699,
    27.279,
    37.532,
    "Balat · nehir limanı",
    "Balat · river port",
    "Açık deniz bağlantısı kesilince tekneler Büyük Menderes üzerinden Balat’a ulaştı. İskele yeri kesin değil.",
    "After direct sea access was lost, vessels sailed upriver to Balat. The landing location is uncertain.",
  ],
];
const refs = [
  "https://cnrs.hal.science/hal-04255653",
  "https://tidsskrift.dk/pdia/article/download/24132/21170/55836",
];
export function waterways({ state, api, t, link, active, phase }) {
  const at = (id) => document.getElementById(id);
  let targets = [],
    lastYear,
    preview = [];
  const names = ["Küçük Menderes", "Büyük Menderes"];
  const visible = () => active(8) && api.camera()[2] < 3;
  let cores=[], failed=false, showCores=new URLSearchParams(location.search).get("cores")==="1";
  function reload(){
    preview=features();
    const el=at("inventory");
    if(el)el.outerHTML=inventory();
    api.draw();
  }
  let requested=false,core=new URLSearchParams(location.search).get("bore");
  function loadCores(){
  if(requested||!showCores)return;
  requested=true;
  fetch("./cores.geojson?v=16").then(r=>r.json()).then(data=>{
    cores=data.features;
    reload();card(preview.find(p=>p.id===core));
  }).catch(()=>{failed=true;reload()});
  }
  at("geoNote").addEventListener("change",ev=>{
    if(ev.target.id!=="cores")return;
    showCores=ev.target.checked;loadCores();if(!showCores)core=null;
    targets=[];
    reload();
  });
  function inventory(){
    loadCores();
    const names=cores.filter(r=>!r.geometry).map(r=>r.properties.code).join(", ");
    return '<div id="inventory" style="margin-bottom:10px"><label><input type="checkbox" id="cores" '+(showCores?'checked':'')+'> '+t("Core inventory","Sondaj envanteri")+'</label>'+
    (failed?t(" • load error"," • yüklenemedi"):showCores&&!cores.length?" …":showCores?'<div class="row">'+cores.filter(r=>r.geometry).map(r=>'<button data-hydro="'+r.properties.code+'">'+(r.properties.estimated?'≈ ':'')+r.properties.code+'</button>').join("")+'</div><small>'+
    t("White · published. Pink ≈ plan estimates at close zoom. All periods. Unlocated: ","Beyaz · yayımlanmış. Pembe ≈ yakından görünen plan tahmini. Tüm dönemler. Konum doğrulanmadı · ")+names+'</small><br><a href="./cores.geojson" download>GeoJSON ↓</a>':"")+'</div>';
  }
  function features() {
    const { y } = state(),
      items = [];
    for (let i of [0, 1]) {
      let k = phase(i, y),
        points = channels[i][k];
      if (!points) continue;
      const mouth = points.at(-1);
      let info = t(
        "Modelled intersection of a proposed channel and the water mask. Not a surveyed mouth.",
        "Önerilen yatağın su yüzeyiyle kesiştiği model noktasıdır. Kesin ağız konumu bilinmiyor.",
      );
      if (i === 1 && y === 395)
        info += t(
          " The text places the 4th-century mouth farther west, near Lade.",
          " Metin 4. yüzyıl ağzını daha batıda, Lade yakınında tarif eder.",
        );
      items.push({
        id: "mouth" + i,
        i,
        points,
        xy: mouth,
        name: names[i] + t(" · outlet", " · ağız"),
        info,
        kind: 0,
      });
    }
    if (y === 395)
      items.push({
        id: "lade",
        i: 1,
        xy: [27.235, 37.521],
        name: t("Lade · alternative", "Lade · alternatif"),
        info: t(
          "Literary account, 4th century. Between Lade and the mainland west of Miletus. Approximate area, not a second known outlet.",
          "4. yüzyıl anlatısı ağzı Milet’in batısında, Lade ile anakara arasına yerleştirir. İşaret yaklaşık bölgeyi gösterir, ikinci bir ağız kanıtı değildir.",
        ),
        kind: 2,
      });
    entries.forEach(([i, a, b, x, h, tr, en, tu, eng], j) => {
      if (y >= a && y <= b)
        items.push({
          id: "port" + j,
          i,
          xy: [x, h],
          name: t(en, tr),
          enSource: en==="Roman harbour" ? "https://doi.org/10.1002/esp.3914" : null,
          info: t(eng, tu),
          kind: 1,
        });
    });
    if(showCores)for(const {geometry,properties:r} of cores){
      if(!geometry)continue;
      items.push({id:r.code,name:(r.estimated?"≈ ":"")+r.code,i:0,kind:r.estimated?4:3,xy:geometry.coordinates,enSource:r.source,
        info:r.original+" · "+(r.datum||t("datum unverified","datum doğrulanmadı"))+"<br>"+t(r.en,r.tr)});
    }
    return items;
  }
  function card(item) {
    if (!item) return;

    core=item.kind>=3?item.id:null;
    at("geoPick").innerHTML =
      "<b>" +
      item.name +
      "</b><br>" +
      item.info +
      " " +
      link(
        t("Source", "Kaynak"),
        item.kind === 0 && item.i === 1
          ? "https://doi.org/10.11588/propylaeum.905.c11770"
          : item.enSource || refs[item.i],
      );
  }
  function ui() {
    const { y } = state();
    if (y !== lastYear) {
      lastYear = y;
      targets = [];
    }
    preview = features();
    let groups = [0, 1].map((i) => {
      const a = preview.filter((o) => o.i === i && o.kind<3);
      return a.length
        ? '<div class="hydroRow"><strong>' +
            (i ? "Milet" : "Efes") +
            "</strong> " +
            a
              .map(
                (o) =>
                  '<button data-hydro="' +
                  o.id +
                  '">' +
                  (o.kind === 0 ? t("Mouth", "Ağız") : o.name) +
                  "</button>",
              )
              .join("") +
            "</div>"
        : "";
    });
    return (
      '<div id="hydro"><small>' +
      t(
        "Dashed blue · possible bed, ring · model mouth, gold · port area. Select a name to focus. Beds are inferred from terrain and shorelines.",
        "Kesik mavi olası yatak, halka model ağzı, altın işaret liman alanı. Adı seçerek incele. Yataklar topoğrafya ve kıyı modelinden türetildi.",
      ) +
      "</small>" +
      groups.join("") +
      (y>=200 && y<=600 ? '<details open style="margin-top:10px"><summary style="cursor:pointer;color:#87e9df">'+
        t("Sediment evidence","Sondaj bulguları")+'</summary><p>'+
        link("Eph 244 · Eph 276","https://doi.org/10.1002/esp.3914")+
        t(" · Canal seeds date to 256–402 CE. Basin wood dates to 558–649 CE in a brackish unit. These ranges date samples, not the coastline.",
          " · Kanalda tohumlar MS 256–402, havzanın acı su biriminde odun MS 558–649 aralığına tarihlendi. Tarihler örneklere aittir.")+
        '</p><p>'+link("Mil 3 · Fig. 19",refs[1])+
        t(" · Early Byzantine ceramics and brackish fauna at the entrance support sheltered water. No surveyed core position plotted.",
          " · Liman girişinde Erken Bizans seramiği ve acı su faunası korunaklı bir su ortamına işaret ediyor. Sondajın kesin yeri çizilmedi.")+
        (y>=300?t(" Regional map cross-validation error ≈ 811 m."," Bölgesel haritanın çapraz doğrulama hatası ≈ 811 m."):"")+
        '</p>'+link(t("Method and limits","Yöntem ve sınırlar"),"https://github.com/Sicilyali/anadolu-zaman-atlasi/blob/main/METHODS.md#v12")+
        '</details>':"") +
      "</div>"
    );
  }
  function choose(id) {
    let item = preview.find((o) => o.id === id);
    if (!item) return;
    api.stop();
    card(item);
    let [x, h] = item.xy;
    api.place(x, h, item.kind===4 || item.id==="MIL 233" ? 0.003 : ["Eph 244","Eph 276"].includes(item.id) ? .021 : item.kind === 1 || item.kind===3 ? 0.12 : item.i ? 0.46 : 0.18, 0, 0.14);
  }
  function click(x, h) {
    if (!visible()) return false;
    let a = targets.find(
      ([l, b, r, d]) => x >= l && x <= r && h >= b && h <= d,
    );
    if (!a) return false;
    card(a[4]);
    api.draw();
    return true;
  }
  function paint(g, S) {
    if (!visible()) return;
    g.save();
    g.lineJoin = "round";
    g.lineCap = "round";
    for (let { points } of preview) {
      if (!points) continue;
      let p = new Path2D();
      for (let [a, b] of points) p.lineTo(a, b);
      for (let [color, w, dash] of [
        ["#062d46", 5, []],
        ["#1e99c7", 3.5, []],
        ["#a8faff", 1.8, [6, 4]],
      ]) {
        g.lineWidth = w / S;
        g.strokeStyle = color;
        g.setLineDash(dash.map((n) => n / S));
        g.stroke(p);
      }
    }
    const { y } = state();
    if (y >= 200 && y <= 600) {
      const p = new Path2D();
      p.moveTo(27.331732, 37.944755);
      p.lineTo(27.328821, 37.944988);
      p.lineTo(27.323726, 37.947145);
      p.lineTo(27.317758, 37.949068);
      g.strokeStyle = "#072e45";
      g.lineWidth = 4 / S;
      g.setLineDash([]);
      g.stroke(p);
      g.strokeStyle = "#78dcec";
      g.lineWidth = 2 / S;
      g.stroke(p);
    }
    g.restore();
  }
  function labels(g, project) {
    targets = [];
    if (!visible()) return;
    g.save();
    g.font = "600 12px system-ui";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.setLineDash([]);
    let used = [],
      side = at("lab").closest("aside").getBoundingClientRect();
    let coords = preview.filter(o=>o.kind!==4 || api.camera()[2]<.03)
      .map((o) => [o, ...project(...o.xy)])
      .filter(
        ([, x, y]) => x > 0 && y > 55 && x < innerWidth && y < innerHeight - 75,
      );
    for (let [item, x, y] of coords) {
      let color = ["#80efff", "#ffcf79", "#efa3ff","#ffffff","#ff97cb"][item.kind];
      g.beginPath();
      g.arc(x, y, 6, 0, Math.PI * 2);
      g.fillStyle = "#092733";
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2.5;
      g.stroke();
      if (item.kind === 1) {
        g.fillStyle = color;
        g.fillRect(x - 2.5, y - 2.5, 5, 5);
      }
      targets.push([x - 10, y - 10, x + 10, y + 10, item]);
      let w = g.measureText(item.name).width + 16;
      for (let dy of [-27, 28, -52, 53, -78, 79]) {
        let ok = false;
        for (let dir of [1, -1]) {
          let l = x + (dir > 0 ? 15 : -15 - w),
            h = y + dy - 11;
          if (
            l < 6 ||
            l + w > innerWidth - 8 ||
            h < 65 ||
            h + 22 > innerHeight - 102 ||
            (l < side.right && h < side.bottom && h + 22 > side.top) ||
            used.some(
              ([a, b, r]) => l < r + 4 && l + w > a - 4 && Math.abs(h - b) < 24,
            ) ||
            coords.some(
              ([, u, v]) =>
                u >= l - 10 && u <= l + w + 10 && v >= h - 10 && v <= h + 32,
            )
          )
            continue;
          g.beginPath();
          g.moveTo(x + dir * 5, y);
          g.lineTo(dir > 0 ? l : l + w, h + 11);
          g.strokeStyle = color;
          g.lineWidth = 1;
          g.stroke();
          g.fillStyle = "#08232ef4";
          g.beginPath();
          g.roundRect(l, h, w, 22, 5);
          g.fill();
          g.fillStyle = color;
          g.fillText(item.name, l + 8, h + 11);
          used.push([l, h, l + w]);
          targets.push([l, h, l + w, h + 22, item]);
          ok = true;
          break;
        }
        if (ok) break;
      }
    }
    g.restore();
  }
  return {get core(){return showCores&&active(8)?core:null}, enableCores(){showCores=true;loadCores()}, inventory,get showCores(){return showCores}, ui, choose, click, paint, labels };
}
