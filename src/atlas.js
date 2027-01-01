import {shapes,path,worldPath,landPath,textureSize,ground,geography,shoreline} from './surface.js';
import {mapScale,footprint} from './footprint.js';
import {atlasData,partial,loadWorld} from "./start.js?v=19.3";
import * as T from "./three.js";
import { research } from "../study.js?v=19.3";
let lab, second, secondTex;
const englishBoot=(new URLSearchParams(location.search).get("lang")||document.documentElement.lang)==="en";
if(englishBoot)document.getElementById("state").textContent="Loading terrain…";
// Prepare the renderer while the geometry module is still resolving.
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,1000);
let gl,mesh;
try{
  gl=new T.WebGLRenderer({canvas:document.getElementById('scene'),antialias:false,alpha:true});
}catch{/* resize() uses the original flat renderer */}
  if(gl){
    // Link the real material while the terrain images and research UI initialise.
    mesh=new T.Mesh(new T.PlaneGeometry(1,1),
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: {
            sweep: { value: 0 },
            cut: { value: -1 },
            rightMap: { value: null },
            older: { value: null },
            newer: { value: null },
            f: { value: 1 },
          },
          vertexShader:
            "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader:
            "uniform sampler2D older,newer,rightMap;uniform float sweep;uniform float cut;uniform float f;varying vec2 v;void main(){float phase=f;if(sweep!=0.){float along=clamp(0.5+sweep*(v.x-0.5)*1.6,0.,1.);phase=smoothstep(0.,1.,f*3.0-2.0*along);}gl_FragColor=cut>=0. && gl_FragCoord.x>cut?texture2D(rightMap,v):(phase>=1.?texture2D(newer,v):mix(texture2D(older,v),texture2D(newer,v),phase));}",
        }),
      );
    scene.add(mesh);
    gl.compile(scene,cam);
  }
const { DATA, PHYSICAL, GLOBAL, CITYTEXT, EXTRA, IMAGES, tiles, loadOuter, moreAreas, moreZones } = await atlasData.catch((e) => {
  document.getElementById("state").textContent =
    "Veri yüklenemedi / Reload · " + e.message;
  throw e;
});
const $ = (s) => document.querySelector(s),
  el = (id) => $("#" + id),
  on = (id, f) => (el(id).onclick = f),
  cv = el("labels"),
  ctx = cv.getContext("2d"),
  flat = el("scene"),
  [[dict, epochs]] = DATA;
let [,fine,coarse]=DATA;
const colors = [
  "#117d73",
  "#ad4030",
  "#60478c",
  "#bd812e",
  "#56803e",
  "#285f91",
  "#a34971",
  "#887459",
  "#a95b28",
  "#288693",
  "#925634",
  "#9270a8",
  "#526fa4",
  "#855f58",
];
const last = 642,
  k = 0.784;
// Keep complete paths for point queries. For painting, replace runs
// entirely outside one clipping plane with chords outside that plane.
// Retain both end vertices of every potentially visible segment.
function landCache(){return {get 0(){
  const value=path(fine);
  Object.defineProperty(this,0,{value,configurable:true});
  return value;
}}}
let lands=landCache();
function visibleLand(box){
  const source=span>90?coarse:fine;
  if(box.source===source)return box.land;
  const result=landPath(box,source,S);
  box.source=source;
  return box.land=result;
}
function feature([id, star, pp]) {
  if (!pp.length) pp = EXTRA[2][id];
  let [n, c, city, x, y, info] = dict[id],
    x0 = 180,
    x1 = -180,
    y0 = 90,
    y1 = -90;
  for (let poly of pp)
    for (let j = 0; j < poly[0].length; j += 2) {
      let a = poly[0][j],
        b = poly[0][j + 1];
      x0 = Math.min(a, x0);
      x1 = Math.max(a, x1);
      y0 = Math.min(b, y0);
      y1 = Math.max(b, y1);
    }
  return { id, star, n, c, city, x, y, info, p: path(pp), x0, y0, x1, y1 };
}
for (let e of epochs) {
  const raw=e[3];
  Object.defineProperty(e,3,{configurable:true,enumerable:true,get(){
    const rows=raw.map(feature);
    Object.defineProperty(e,3,{value:rows,writable:true,enumerable:true});
    return rows;
  },set(rows){Object.defineProperty(e,3,{value:rows,writable:true,enumerable:true})}});
}
const [[timeMap, changes, events, rulers, zones], areaData, antique] = EXTRA;
const originals = epochs.slice(),
  book = {},
  years = Object.keys(changes).map(Number),
  cache = new Map();
function indexZones(rows){
for (let [key, g] of Object.entries(rows)) {
  let x0 = 180,
    x1 = -180,
    y0 = 90,
    y1 = -90;
  for (let poly of g)
    for (let j = 0; j < poly[0].length; j += 2) {
      let a = poly[0][j],
        b = poly[0][j + 1];
      x0 = Math.min(x0, a);
      x1 = Math.max(x1, a);
      y0 = Math.min(y0, b);
      y1 = Math.max(y1, b);
    }
  book[key] = { get p(){const value=path(g);Object.defineProperty(this,"p",{value});return value}, x0, x1, y0, y1 };
}
}
indexZones(zones);
let zonesReady=!moreZones;
async function restoreZones(){
  if(zonesReady)return;
  const rows=await moreZones();
  if(!zonesReady){
    Object.assign(zones,rows);
    indexZones(rows);
    zonesReady=true;
  }
}
const stories = {
  1299: [
    "Söğüt ve çevresi",
    "1299 geleneksel kuruluş tarihidir. Renkli saha Söğüt, Bilecik ve Eskişehir çevresindeki uç bölgesini genelleştirir.",
  ],
  1302: [
    "Koyunhisar Savaşı",
    "Osman Bey’in Bizans kuvvetlerine karşı kazandığı başarı, İznik çevresindeki baskıyı artırdı. Kuruluşun tarihlendirilmesinde 1302 de öne sürülür.",
  ],
  1326: [
    "Bursa’nın alınışı",
    "Bursa’nın teslimiyle beylik bir şehir merkezine kavuştu. İznik ve İzmit izleyen yıllarda el değiştirdi.",
  ],
  1331: [
    "İznik’in fethi",
    "İznik’in alınması, Bizans’ın doğu Marmara’daki dayanaklarından birinin daha kaybıydı.",
  ],
  1354: [
    "Gelibolu’dan Rumeli’ye",
    "Gelibolu’nun ele geçirilmesi, Çanakkale Boğazı’nın Avrupa yakasında kalıcı bir üs sağladı.",
  ],
  1361: [
    "Edirne çevresi",
    "Edirne’nin alınışı için farklı tarihler önerilir. Burada bölgesel veri setinin 1361 tercihi izlendi. Sarayın geçişi ayrı bir süreçti.",
  ],
  1389: [
    "Kosova Savaşı",
    "I. Murad’ın ölümüyle I. Bayezid tahta geçti. Tâbilik ilişkisi, doğrudan ilhak olarak boyanmadı.",
  ],
  1396: [
    "Niğbolu Savaşı",
    "Niğbolu zaferinin ardından Osmanlıların aşağı Tuna üzerindeki konumu güçlendi.",
  ],
  1402: [
    "Ankara Savaşı",
    "Timur’un zaferiyle Anadolu beyliklerinin bir bölümü yeniden kuruldu. Şehzadelerin ayrı yönetimleri tek renkte gösterilir.",
  ],
  1413: [
    "Fetret Devri sona eriyor",
    "Çelebi Mehmed hanedan mücadelesini kazanarak yönetimi yeniden birleştirdi.",
  ],
  1453: [
    "İstanbul’un fethi",
    "29 Mayıs’ta Konstantinopolis alındı. Osmanlı yönetiminin merkezi İstanbul’a taşındı.",
  ],
  1461: [
    "Karadeniz kıyıları",
    "Sinop ve Trabzon’un alınmasıyla Osmanlılar güney Karadeniz kıyısında hâkimiyetlerini genişletti.",
  ],
  1473: [
    "Otlukbeli Savaşı",
    "Osmanlılarla Akkoyunlular Erzincan yakınlarında karşılaştı. Zafer, Akkoyunlu ülkesinin ilhakı anlamına gelmedi.",
  ],
  1514: [
    "Çaldıran Savaşı",
    "Osmanlıların Safevîler karşısında kazandığı zafer, Doğu Anadolu’daki güç dengesini değiştirdi.",
  ],
  1516: [
    "Mercidâbık Savaşı",
    "Memlük ordusunun yenilmesinin ardından Suriye’de Osmanlı yönetimi kuruldu.",
  ],
  1517: [
    "Mısır seferi",
    "Ridâniye sonrasında Kahire alındı. Hicaz’la yeni bir yönetim ve himaye ilişkisi kuruldu.",
  ],
  1526: [
    "Mohaç Savaşı",
    "Macar krallık ordusu yenildi. Budin’in doğrudan Osmanlı idaresine alınması 1541’de gerçekleşti.",
  ],
  1534: [
    "Bağdat’ın alınması",
    "Irakeyn seferi sırasında Bağdat Osmanlı idaresine geçti. Kent, sonraki yüzyılda yeniden el değiştirdi.",
  ],
  1541: [
    "Budin eyaleti",
    "Budin’in eyalet merkezine dönüşmesiyle Orta Macaristan’da doğrudan Osmanlı yönetimi başladı.",
  ],
  1571: [
    "Kıbrıs ve İnebahtı",
    "Mağusa’nın alınmasıyla Kıbrıs seferi tamamlandı. Aynı yıl İnebahtı’da Osmanlı donanması yenildi.",
  ],
  1590: [
    "Ferhad Paşa Antlaşması",
    "Safevîlerle yapılan antlaşma, önceki seferlerde doğuda elde edilen geniş alanların Osmanlı yönetiminde kalmasını tanıdı.",
  ],
  1596: [
    "Eğri’nin fethi",
    "Eğri’nin alınmasıyla Osmanlı idaresi Orta Avrupa’da genişledi. Harita doğrudan yönetim ölçütünü izler.",
  ],
  1639: [
    "Kasrışîrin Antlaşması",
    "Bağdat’ın 1638’de geri alınmasını izleyen antlaşma Osmanlı ile Safevîlerin Irak ve İran üzerindeki denetimini düzenledi.",
  ],
  1669: [
    "Girit seferinin sonu",
    "Kandiye’nin teslimiyle adanın büyük bölümü Osmanlılara geçti. Bazı kıyı kaleleri daha uzun süre Venedik yönetiminde kaldı.",
  ],
  1683: [
    "II. Viyana Kuşatması",
    "Kuşatmanın başarısız olması uzun bir savaş dönemini başlattı. Macaristan’daki kayıplar izleyen yıllara dağıldı.",
  ],
  1686: [
    "Budin’in kaybı",
    "Habsburg kuvvetlerinin Budin’i almasıyla Orta Macaristan’daki Osmanlı hâkimiyeti geriledi.",
  ],
  1699: [
    "Karlofça Antlaşması",
    "Macaristan’ın büyük bölümündeki önceki kayıplar antlaşmayla tanındı. Podolya Lehistan’a bırakıldı.",
  ],
  1718: [
    "Pasarofça Antlaşması",
    "Avusturya Banat ve Belgrad’ı aldı. Daha önce Venedik’ten geri alınan Mora Osmanlılarda kaldı.",
  ],
  1739: [
    "Belgrad Antlaşması",
    "Belgrad ve Kuzey Sırbistan yeniden Osmanlılara geçti. Tuna ile Sava yeniden sınır hattının önemli parçaları oldu.",
  ],
  1774: [
    "Küçük Kaynarca",
    "Kırım Hanlığı siyasi bakımdan bağımsız kabul edildi. Hanlığın tamamı önceden doğrudan Osmanlı toprağı olarak boyanmadı.",
  ],
  1829: [
    "Edirne Antlaşması",
    "Osmanlı-Rus savaşının ardından Balkanlar ve Kafkasya’da denetim alanları değişti. Yunan bağımsızlığına giden süreç hızlandı.",
  ],
  1878: [
    "Berlin Antlaşması",
    "Balkanlarda yeni siyasi sınırlar oluştu. Kars, Ardahan ve Batum Rusya’ya bırakıldı. Bosna’da yönetim Avusturya-Macaristan’a geçti.",
  ],
  1882: [
    "Mısır’da Britanya işgali",
    "Mısır’ın hukuki bağı sürse de Britanya fiilî yönetimi ele aldı. Haritada bu nedenle 1882’de renk değişir.",
  ],
  1912: [
    "Trablusgarp ve Balkanlar",
    "Uşi Antlaşması ve I. Balkan Savaşı sonucunda Kuzey Afrika ile Rumeli’de geniş alanlar el değiştirdi.",
  ],
  1913: [
    "Balkan savaşlarının sonu",
    "Edirne geri alındı. Önceki yılın geçici işgali veri setinde kalıcı kayıp sayılmadığı için ayrıca çizilmedi.",
  ],
  1918: [
    "Mondros Mütarekesi",
    "Yıl içinde Kafkasya’da ilerleme ve geri çekilme yaşandı. Harita yıl sonunu gösterir. İşgal bölgelerini ayrı ayrı göstermez.",
  ],
  1919: [
    "İşgal ve direniş",
    "İzmir’in işgali ve Millî Mücadele’nin başlangıcı. Renkli saha işgal ordularının ve cephelerin konumunu temsil etmez.",
  ],
  1920: [
    "Ankara’da Meclis",
    "23 Nisan’da TBMM açıldı. Kars’ı geri alan Ankara hükümetidir. Sevr’in öngördüğü fakat uygulanmayan paylaşım çizilmedi.",
  ],
  1921: [
    "Ankara Antlaşması",
    "Ankara hükümeti ile Fransa arasındaki antlaşma güney sınırının ana hatlarını belirledi. Harita İstanbul ve Ankara idarelerini ayırmaz.",
  ],
  1922: [
    "Saltanatın kaldırılması",
    "Büyük Taarruz ve Mudanya Mütarekesi’ni 1 Kasım’da saltanatın kaldırılması izledi. Yıl sonu alanı Osmanlı toprağı olarak okunmamalıdır.",
  ],
};
function reign(y) {
  return y >= 1402 && y < 1413
    ? "Fetret Devri"
    : y === 1922
      ? "TBMM · Saltanatın sonu"
      : rulers.filter(([a, b]) => a <= y && y <= b).at(-1)?.[2] ||
        "Geçiş dönemi";
}
function cityOf(y) {
  return y < 1326
    ? "os"
    : y < 1365
      ? "bu"
      : y < 1453
        ? "ed"
        : y < 1922
          ? "ott"
          : "tur";
}
const ott = (i) => i >= 15 && i <= 638,
  yearOf = (i) => i + 1284,
  toIndex = (y) => y - 1284;
function eventAt(y) {
  let l = changes[y] || [],
    e = events[y] || [],
    a = stories[y];
  let h =
    a?.[0] ||
    e[0]?.[0] ||
    (l[0] ? l[0][1] + (l.length > 1 ? " ve çevresi" : "") : reign(y));
  let desc =
    a?.[1] ||
    l[0]?.[3] ||
    (e.length
      ? "Kaydedilen olay bu modelde yeni bir sınır değişikliğine yol açmadı."
      : "Bu yıl için yeni bir bölge değişimi kaydedilmedi. " +
        timeMap[y] +
        " yılındaki son görünüm korunuyor.");
  return [String(y), h, desc, []];
}
const contexts = Object.fromEntries(
  originals.slice(15, 25).map((e) => [e[0], e]),
);
epochs.splice(
  15,
  10,
  ...Array.from({ length: 624 }, (_, j) => eventAt(1299 + j)),
);
let ticket = 0,
  highlight = true;
async function prepare(i) {
  if (!ott(i) || epochs[i][3].length) return;
  let y = yearOf(i),
    key = timeMap[y],
    c = cityOf(y);
  if (!cache.has(key)) {
    const pp=areaData[key];
    cache.set(key, feature([c, 1, pp]));
  }
  let [n, color, city, x, y0, info] = dict[c];
  if (y >= 1920) {
    n = y === 1922 ? "Türkiye • TBMM" : "Millî Mücadele dönemi";
    info = stories[y][1];
  }
  if (y === 1922) color = 0;
  if (y < 1920)
    info =
      "Bu görünüm bölge düzeyinde fiilî denetimi özetler. " +
      (y >= 1402 && y < 1413 ? "Fetret Devri’nde yönetim bölünmüştü. " : "") +
      epochs[i][2];
  epochs[i][3] = [
    { ...cache.get(key), id: "dynasty", n, c: color, city, x, y: y0, info },
    ...(contexts[y]?.[3] || []),
  ];
}

const physicalRows=rows=>rows.map(([n, t, size, x, y, r]) => ({
  n,
  t,
  size,
  x,
  y,
  get p(){const value=path([r]);Object.defineProperty(this,"p",{value});return value},
}));
let natural=physicalRows(PHYSICAL);
PHYSICAL.length=0;
let atlasRows = [],
  activeWorld = new Map(),
  rowPaths = new Map();
const meta = Object.fromEntries(
  CITYTEXT.trim()
    .split("\n")
    .map((s) => {
      let [n, t, c, x, y, k] = s.split("|");
      return [n, [t, c, +x, +y, k]];
    }),
);
const historicYears = [
  -1650, -1300, -700, -560, -500, -323, -89, 200, 395, 600, 900, 1025, 1097,
  1200, 1237,
];
const stamp = (i) =>
  ott(i)
    ? yearOf(i)
    : i < 15
      ? historicYears[i]
      : [1923, 1938, 1939, 2024][i - 639];
const when = (y) => (y < 0 ? "MÖ " + -y : String(y));
const generic = (n) =>
  n
    .replace(/^Kingdom of (.+)$/, "$1 Krallığı")
    .replace(/^Principality of (.+)$/, "$1 Prensliği")
    .replace(/^Duchy of (.+)$/, "$1 Dükalığı")
    .replace(/^Sultanate of (.+)$/, "$1 Sultanlığı")
    .replace(/^Republic of (.+)$/, "$1 Cumhuriyeti")
    .replace(/ Empire$/, " İmparatorluğu")
    .replace(/ Dynasty$/, " Hanedanı")
    .replace(/ Khanate$/, " Hanlığı");
const center = (name, y, c, x, v) => {
  let use = (...a) => [a[0], a[1], a[2]];
  if (name === "Timurid Empire" && y >= 1409) return use("Herat", 62.2, 34.35);
  if (name === "Teutonic Order" && y >= 1457)
    return use("Königsberg", 20.51, 54.71);
  if (name === "Lodi Dynasty" && y >= 1504) return use("Agra", 78.02, 27.18);
  if (name === "House of Savoy" && y < 1563)
    return use("Chambéry", 5.92, 45.57);
  if (name === "Safavid Dynasty" && y >= 1555)
    return y < 1598 ? use("Kazvin", 50, 36.27) : use("İsfahan", 51.68, 32.65);
  if (name === "Aq Qoyunlu" && y >= 1468) return use("Tebriz", 46.29, 38.08);
  if (name === "Principality of Wallachia" && y >= 1659)
    return use("Bükreş", 26.1, 44.43);
  if (name === "Principality of Moldavia" && y >= 1564)
    return use("Yaş", 27.59, 47.16);
  if (name === "Polish-Lithuanian Commonwealth" && y >= 1596)
    return use("Varşova", 21.01, 52.23);
  if (name === "Russian Empire" && y >= 1728 && y < 1732)
    return use("Moskova", 37.62, 55.75);
  if (name === "Russian Empire" && y >= 1914)
    return use("Petrograd", 30.31, 59.94);
  if (name === "Ming Dynasty" && y >= 1421) return use("Pekin", 116.4, 39.9);
  if (name === "Mughal Empire" && y >= 1648) return use("Delhi", 77.22, 28.66);
  if (name === "Mughal Empire" && y >= 1585 && y < 1598)
    return use("Lahor", 74.34, 31.56);
  if (name === "Mughal Empire" && y >= 1571 && y < 1585)
    return use("Fetihpur Sikri", 77.66, 27.09);
  if (
    name === "Kingdom of France" &&
    y >= 1682 &&
    y < 1789 &&
    !(y >= 1715 && y < 1722)
  )
    return use("Versay", 2.12, 48.8);
  if (name === "United States of America" && y < 1800)
    return y >= 1790
      ? use("Philadelphia", -75.16, 39.95)
      : use("New York", -74, 40.71);
  if (name === "British Raj" && y >= 1912) return use("Delhi", 77.22, 28.66);
  if (name === "Kingdom of Italy" && y < 1871)
    return y < 1865
      ? use("Torino", 7.68, 45.07)
      : use("Floransa", 11.25, 43.77);
  if (name === "Kingdom of Hungary" && y >= 1536)
    return use("Pressburg", 17.11, 48.15);
  if (name === "Crimean Khanate" && y < 1532)
    return use("Kırk Yer", 33.92, 44.74);
  if (name === "Albania" && y < 1920) return use("Dıraç", 19.45, 41.32);
  if (name === "Qing Dynasty" && y < 1644) return use("Mukden", 123.43, 41.8);
  if (name === "Republic of China" && y >= 1928)
    return use("Nankin", 118.79, 32.06);
  if (name === "Kingdom of Greece" && y < 1834)
    return use("Nafplio", 22.8, 37.57);
  if (name === "Kingdom of Georgia" && y < 1122)
    return use("Kutaisi", 42.7, 42.27);
  if (
    (name === "Kingdom of Spain" && y < 1561) ||
    (name === "Spanish Empire" && y < 1561) ||
    (name === "Kingdom of Serbia" && y < 1800) ||
    (name === "Kingdom of Italy" && y < 1861)
  )
    return use("", 0, 0);
  if (name === "Beylik of Dulkadir" && y >= 1507)
    return use("Maraş", 36.92, 37.58);
  return [c, x, v];
};
let full=!partial, pendingWorld;
function ensureWorld(){
  if(full)return Promise.resolve(true);
  if(!pendingWorld){
    const note=document.createElement("div");
    note.setAttribute("role","status");
    note.id="worldProgress";
    document.getElementById(note.id)?.remove();
    note.textContent=englishBoot?"Loading other years…":"Diğer dönemler yükleniyor…";
    document.body.append(note);
    pendingWorld=Promise.all([loadWorld(),restoreZones(),tiles?.ensureDEM()]).then(([data])=>{
      readWorld(data);full=true;note.remove();
      return true;
    }).catch(()=>{
      pendingWorld=null;
      note.textContent=englishBoot?"Other years unavailable. Try again.":"Diğer dönemler yüklenemedi. Tekrar deneyin.";
      setTimeout(()=>note.remove(),5000);
      return false;
    });
  }
  return pendingWorld;
}
function readWorld(data=GLOBAL) {
  const next=[];
  for (const row of data) {
      let [name, f, t, wiki, q, size, bounds, lx, ly, rings] = row;
      if (name.startsWith("(")) continue;
      let [x0, y0, x1, y1] = bounds;
      next.push({
        name,
        f,
        t,
        wiki,
        q,
        size,
        x0,
        y0,
        x1,
        y1,
        lx,
        ly,
        rings,
      });
  }
  atlasRows.length=0;
  for(const row of next)atlasRows.push(row);
  data.length=0;
}
function geometry(r) {
  if (rowPaths.has(r)) return rowPaths.get(r);
  const p=worldPath(r.rings);
  if (rowPaths.size > 950) rowPaths.delete(rowPaths.keys().next().value);
  rowPaths.set(r, p);
  return p;
}
const palette = {
  "Mamluk Sultanate": 5,
  "Byzantine Empire": 2,
  "Aq Qoyunlu": 8,
  "Qara Qoyunlu": 2,
  "Safavid Dynasty": 2,
  "Russian Empire": 5,
  "Republic of Venice": 9,
  "Kingdom of Hungary": 4,
  "Beylik of Karaman": 3,
  "Principality of Wallachia": 6,
  "Principality of Moldavia": 10,
  "Crimean Khanate": 4,
  "Habsburg Monarchy": 3,
  "Timurid Empire": 9,
  "Golden Horde": 4,
  "Empire of Trebizond": 6,
  "Beylik of Dulkadir": 4,
  "Beylik of Isfendiyar": 5,
  Ilkhanate: 8,
  "Ottoman Empire": 13,
};
function incorporate(i) {
  if (i === last || activeWorld.has(i)) return;
  let y = stamp(i),
    original = epochs[i][3],
    preserved = ott(i) ? original.slice(0, 1) : original;
  let names = new Set(preserved.map((a) => a.id)),
    seen = new Set(),
    newRows = [];
  let rows = atlasRows
    .filter((r) => y >= r.f && y <= r.t)
    .sort((a, b) => a.size - b.size);
  for (let a of rows) {
    let { name, f, t, wiki, q, size, x0, x1, y0, y1, lx, ly } = a;
    if (
      (name === "Ottoman Empire" && (y >= 1920 || (pane && ott(i)))) ||
      name === "Republic of Turkey"
    )
      continue;
    const [n0, c0, x2, y2, key] = meta[name] || [generic(name), "", 0, 0, ""];
    if (
      !ott(i) &&
      (names.has(key) ||
        preserved.some((r) => r.n === n0) ||
        (name === "Macedonian Empire" && y === -323))
    )
      continue;
    let p = geometry(a),
      [city, x, yc] = center(name, y, c0, x2, y2);
    let match = [
      [0, 0],
      [0.08, 0],
      [-0.08, 0],
      [0, 0.08],
      [0, -0.08],
      [0.12, 0.12],
      [-0.12, -0.12],
      [0.12, -0.12],
      [-0.12, 0.12],
    ].some(([u, v]) => pick.isPointInPath(p, x + u, yc + v, "evenodd"));
    if (
      !city ||
      seen.has(city) ||
      !match ||
      (ott(i) && pick.isPointInPath(preserved[0].p, x, yc, "evenodd"))
    ) {
      city = "";
      x = lx;
      yc = ly;
    } else seen.add(city);
    let alternate = name === "Ottoman Empire",
      colored =
        palette[name] ??
        [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12][
          Array.from(name).reduce(
            (a, b) => (a * 31 + b.charCodeAt(0)) % 10007,
            0,
          ) % 12
        ];
    let n = alternate ? "Osmanlı • İkinci kaynak" : n0;
    let explanation = alternate
      ? "Cliopatria bu alanı Osmanlı içinde gösteriyor. Padişahlar Atlası aynı tarihte burada doğrudan yönetim göstermiyor. Bu fark bağlılık, tarih veya çizim ölçeğinden kaynaklanabilir."
      : dict[key]?.[5] || "";
    if (name === "Safavid Dynasty")
      explanation =
        "Safevîlerin yönetim merkezi Tebriz’den Kazvin’e, ardından İsfahan’a taşındı. Doğu Anadolu ve Irak’ta Osmanlılarla rekabet ettiler.";
    if (name === "Aq Qoyunlu")
      explanation =
        "Diyarbakır çevresinde güçlenen hanedan, Karakoyunluları yendikten sonra merkezini Tebriz’e taşıdı.";
    if (name === "Austria-Hungary")
      explanation =
        "1867 uzlaşmasıyla Avusturya ve Macaristan ortak hükümdar altında birleşti. Viyana ve Budapeşte iki ayrı idari merkezdi.";
    const ranges = when(f) + (f === t ? "" : " – " + when(t));
    let info =
      (explanation ? explanation + " " : "") +
      "Bu sınır çiziminin veri aralığı " +
      ranges +
      "." +
      (!city ? " Bu kayıtta doğrulanmış merkez işareti yok." : "");
    let r = {
      id: "w" + name,
      n,
      c: colored,
      star:
        [
          "Safavid Dynasty",
          "Byzantine Empire",
          "Mamluk Sultanate",
          "Russian Empire",
          "Habsburg Monarchy",
          "Timurid Empire",
          "Ilkhanate",
        ].includes(name) && !!city,
      city,
      x,
      y: yc,
      x0,
      x1,
      y0,
      y1,
      p,
      lx,
      ly,
      info,
      source: name,
      q,
      wiki,
      alternate,
      size,
      from: f,
      to: t,
    };
    newRows.push(r);
  }
  if (ott(i)) {
    let rest = original
      .slice(1)
      .filter(
        (r) =>
          !newRows.some(
            (z) =>
              z.n === r.n ||
              meta[z.source]?.[4] === r.id ||
              (z.city && z.city === r.city) ||
              (z.source === "Aq Qoyunlu" && r.id === "aq2") ||
              (z.source === "Safavid Dynasty" && r.id === "sf"),
          ),
      );
    epochs[i][3] = [...preserved, ...rest, ...newRows];
  } else epochs[i][3] = [...preserved, ...newRows];
  activeWorld.set(i, original);
  if (activeWorld.size > 9) {
    let j = activeWorld.keys().next().value;
    if (j !== idx) {
      epochs[j][3] = activeWorld.get(j);
      activeWorld.delete(j);
    } else {
      let x = activeWorld.get(j);
      activeWorld.delete(j);
      activeWorld.set(j, x);
    }
  }
}
function displayed(list, x, y, labelOnly=false) {
  const local=labelOnly && box.source===fine && x>=box.x && x<=box.x+box.w && y<=box.y && y>=box.y-box.h;
  if (!pick.isPointInPath(local?box.land:lands[0], x, y, "evenodd")) return null;
  return list.find(
    (r) =>
      r.x0 <= x &&
      r.x1 >= x &&
      r.y0 <= y &&
      r.y1 >= y &&
      pick.isPointInPath(r.p, x, y, "evenodd"),
  );
}
function vicinity(x, y) {
  const list = epochs[idx][3],
    d = clamp(5 / S, 0.018, 0.24),
    out = [];
  for (let [a, b] of [
    [0, 0],
    [0, d],
    [0, -d],
    [d / k, 0],
    [-d / k, 0],
    [d, d],
    [-d, -d],
    [-d, d],
    [d, -d],
  ]) {
    let r = displayed(list, x + a, y + b);
    if (r && !out.includes(r)) out.push(r);
  }
  return out;
}
function switchPanel(r) {
  let panel = el("more");
  panel.replaceChildren();
  if (!r) return;
  const en=lab?.english(), tr=(a,b)=>en?a:b;
  const year=n=>n<0?tr(-n+" BCE","MÖ "+(-n)):String(n);
  const pa=r.id==="dynasty", modern=idx===last;
  const card=document.createElement("div");
  card.id="boundaryEvidence";
  card.style.cssText="border-inline-start:3px dashed currentColor;padding:6px 10px;margin:8px 0;font-size:13px;line-height:1.45";
  const source=modern?"Natural Earth":pa?"Padişahlar Atlası":r.source?"Cliopatria":tr("Editorial geometry","Editoryal çizim");
  const range=modern?"2024":pa?timeMap[yearOf(idx)]:r.source?year(r.from)+" – "+year(r.to):tr("Record missing","Kayıt eksik");
  const heading=document.createElement("strong");
  heading.textContent=source+" · "+range;
  const link=document.createElement("a");
  link.href=pa?"https://doi.org/10.5281/zenodo.24258905":modern?"https://www.naturalearthdata.com/":"./METHODS.md";
  link.target="_blank";link.rel="noreferrer";
  link.textContent=tr("Source and methods","Kaynak ve yöntem");
  card.append(heading,document.createElement("br"),modern?tr("Generalised modern outline.","Genelleştirilmiş güncel sınır."):
    pa?tr("Reconstructed year-end extent. Local control can differ.","Yıl sonu rekonstrüksiyonu. Yerel hâkimiyet farklı olabilir."):
    r.source?tr("Approximate reconstruction. Dates describe this geometry only.","Yaklaşık rekonstrüksiyon. Tarihler yalnızca bu çizimin geçerlilik aralığıdır."):
    tr("Individual provenance unverified. Do not infer local control.","Tekil kaynak doğrulanmadı. Yerel hâkimiyet çıkarılamaz."));
  if(!r.source)card.append(link);
  panel.append(card);
  if (r.source) {
    let piece = document.createElement("div");
    piece.className = "sourceName";
    piece.textContent = "Cliopatria · " + r.source;
    panel.append(piece);
    if (/^Q\d+$/.test(r.q || "")) {
      let a = document.createElement("a");
      a.href = "https://www.wikidata.org/wiki/" + r.q;
      a.target = "_blank";
      a.rel = "noreferrer";
      a.textContent = tr("Polity record","Devlet kaydı");
      panel.append(a);
    }
    let a = document.createElement("a");
    a.href = "https://doi.org/10.1038/s41597-025-04516-9";
    a.target = "_blank";
    a.rel = "noreferrer";
    a.textContent = tr("Data methods","Veri yöntemi");
    panel.append(a);
    if(!full){
      ensureWorld().then(ok=>{if(ok&&chosen===r)switchPanel(r)});
      return;
    }
    let acts = atlasRows.filter(
      (t) => t.name === r.source && t.f <= 1922 && t.t >= 1299,
    );
    let prev = acts
        .filter((t) => t.t < stamp(idx))
        .sort((a, b) => b.t - a.t)[0],
      next = acts.filter((t) => t.f > stamp(idx)).sort((a, b) => a.f - b.f)[0];
    if (ott(idx))
      for (let [z, tag] of [
        [prev?.t, tr("Earlier outline","Önceki çizim")],
        [next?.f, tr("Later outline","Sonraki çizim")],
      ])
        if (z && z >= 1299 && z <= 1922) {
          let b = document.createElement("button");
          b.textContent = tag + " · " + z;
          b.onclick = () => jump(toIndex(z));
          panel.append(b);
        }
  }
}
function identify(x, y, near) {
  el("siteinfo").textContent = "";
  stop();
  el("probe").hidden = true;
  let card = el("more");
  chosen = null;
  detail();
  $("aside").classList.remove("fold");
  $("aside").classList.add("active");
  el("detail").hidden = false;
  el("city").hidden = true;
  el("fit").hidden = true;
  el("kind").textContent =
    epochs[idx][0] +
    " · " +
    Math.abs(y).toFixed(2) +
    "° " +
    (y >= 0 ? "K" : "G") +
    "  " +
    Math.abs(x).toFixed(2) +
    "° " +
    (x >= 0 ? "D" : "B");
  $("#detail h3").textContent =
    near.length > 1
      ? "Sınır çevresi"
      : pick.isPointInPath(lands[0], x, y, "evenodd")
        ? "Kayıt dışı bölge"
        : "Su yüzeyi";
  el("note").textContent =
    near.length > 1
      ? "Seçtiğiniz noktanın yakınında bu siyasi alanlar çizilmiş. Ayrıntılar için birini seçin."
      : near.length
        ? "Kıyıya veya çizimin kenarına yakınsınız."
        : "Seçili tarih ve konum için siyasi sınır kaydı yok. Bu durum bölgede hiçbir yönetim bulunmadığı anlamına gelmez.";
  card.replaceChildren();
  let place = natural
    .filter((r) => pick.isPointInPath(r.p, x, y, "evenodd"))
    .slice(0, 3);
  if (place.length) {
    let div = document.createElement("p");
    div.textContent = place.map((r) => r.n + " · " + r.t).join(" / ");
    card.append(div);
  }
  for (let r of near) {
    let b = document.createElement("button");
    b.textContent = r.n + (r.city ? " · " + r.city : "");
    b.onclick = () => select(r);
    card.append(b);
  }
  $("aside").scrollTop = 0;
  paint();
}

let ready = false,
  idx = 0,
  chosen = null,
  stars = true,
  borders = true,
  az = 0,
  tilt = 0.48,
  lng = 35,
  lat = 39,
  span = 21,
  S,
  W,
  H,
  CX,
  CY,
  small,
  dpr,
  box,
  imgs,
  heights,
  hit = [],
  timer,
  fade = 1,
  anim,
  refresh,
  move,
  prevIdx = 0,
  atlas,
  oldAtlas,
  texture,
  oldTex;
if(!gl){
  tilt = 0;
  el("view").disabled = true;
}
const clamp = (a, b, c) => Math.max(b, Math.min(a, c)),
  lerp = (a, b, t) => a + (b - a) * t,
  ease = (t) => t * t * (3 - 2 * t);
function raster(w, h) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
const pick = raster(2, 2).getContext("2d");
function makeHeight(img) {
  let c = raster(img.width, img.height).getContext("2d",{willReadFrequently:true});
  c.drawImage(img, 0, 0);
  return c.getImageData(0, 0, img.width, img.height).data;
}
let waitingForHeight=false;
function elevation(x, y) {
  if (x > 26.99 && x < 27.65 && y > 37.44 && y < 38.04 && lab?.water(x, y))
    return 0;
  if (x < -45 || x > 112 || y > 66 || y < -21) return 0;
  let i = Math.round(((x + 45) / 157) * 1839),
    j = Math.round(((66 - y) / 87) * 1179),
    a = heights[0][(tiles?1:4) * (1840 * j + i)] * 0.00365;
  if (x > 23 && x < 47 && y > 32 && y < 46) {
    i = Math.round(((x - 23) / 24) * 1095);
    j = Math.round(((46 - y) / 14) * 819);
    if(tiles&&!tiles.fullDEM&&!heights[1][4*(1096*j+i)+3]){
      // A new marker outside the opening sample set must wait for the DEM.
      if(!waitingForHeight){
        waitingForHeight=true;
        performance.mark('atlas-height-miss');
        tiles.ensureDEM().then(()=>draw()).catch(tileError).finally(()=>{waitingForHeight=false});
      }
      return NaN;
    }
    a = lerp(
      a,
      heights[1][4 * (1096 * j + i)] * 0.0023,
      Math.min(1, 47 - x, x - 23, 46 - y, y - 32),
    );
  }
  const base=a*Math.min(1,span/3);
  return lab?.relief.height(x,y,base,span) ?? base;
}
const pane=parent!==window && new URLSearchParams(location.search).get("pane")==="1";
let paperSize=null;
function resize() {
  if(!pane && ready && W===innerWidth && H===innerHeight && dpr===Math.min(2,devicePixelRatio||1))return;
  W = paperSize?.[0]??innerWidth;
  H = paperSize?.[1]??innerHeight;
  small = W <= 850 || H <= 580;
  dpr = paperSize?2:Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr;
  cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (gl) {
    gl.setPixelRatio(dpr);
    gl.setSize(W, H, false);
  } else {
    flat.width = cv.width;
    flat.height = cv.height;
  }
  CX = pane?W/2:small ? W * 0.48 : W * 0.5 + 103;
  CY = pane?H/2:small ? H * 0.53 : H * 0.47;
  if (ready){dropView();rebuild()}
}
function scale(){S=pane?Math.min(W/(span*k),H/(span*.345)):mapScale(W,H,small,span,k)}
function frameBounds(turn=false){
  scale();
  return footprint({W,H,small,CX,CY,S,tilt,az,lng,lat,span,k,turn,detailed:lab?.relief.enabled()});
}
let generation=0,complete=!tiles,outerJob;
function requirements(frame){
  if(!tiles)return null;
  const pixels=tiles.need(frame);
  const local=!tiles.fullDEM&&!tiles.matches?.(frame)?tiles.ensureDEM():null;
  const outside=!complete&&loadOuter(frame);
  if(outside&&!outerJob){
    outerJob=outside.then(([f,c,labels])=>{
      fine=f;coarse=c;natural=physicalRows(labels);lands=landCache();complete=true;
    }).finally(()=>{outerJob=null});
  }
  return pixels||outside||local?Promise.all([pixels,outerJob,local]):null;
}
// Keep at most one full-resolution return view during a gesture. Invalidate
// it on any content change. Geometry is regenerated when swapping views,
// so buffers/listeners never accumulate on the saved texture.
let returnView,forgetView,builtAz=0,motionKind="";
function dropView(){
  cancelGuard();
  clearTimeout(forgetView);
  if(!returnView)return;
  returnView.texture.dispose();
  returnView.atlas.width=0;
  returnView=null;
}
function keepView(){
  if(!gl || !texture || !atlas || second || fade!==1 || pendingPaint ||
    draggingTimeline || !lab?.plainSurface() || atlas.width*atlas.height>((box.rounded||box.extended)?(small?5.5e6:10e6):5e6))return;
  return {box,atlas,texture,builtSpan,builtTilt,builtAz};
}
function expiry(){
  clearTimeout(forgetView);
  if(returnView||spare)forgetView=setTimeout(()=>{if(!job&&!pointers.size)dropView()},3000);
}
function buildMesh(){
  if(!gl)return;
  const {x,y,w,h,segments,rows}=box;
  const geo=new T.PlaneGeometry(w*k,h,segments,rows),pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,elevation(x+w/2+pos.getX(i)/k,y-h/2+pos.getY(i)));
  mesh.geometry.dispose();
  mesh.geometry=geo;
}
function usableReturn(){
  return nearScale(returnView.builtSpan) ||
    (motionKind==="zoom" && returnView.box.extended && span>=returnView.builtSpan);
}
function restoreView(){
  if(!returnView || !lab?.plainSurface() || !visible(returnView.box) ||
    !usableReturn() || pendingPaint || fade!==1)return false;
  el("tileError")?.remove();
  const prev=returnView;
  returnView=keepView();
  if(!returnView){texture?.dispose();atlas.width=0}
  ({box,texture,atlas,builtSpan,builtTilt,builtAz}=prev);
  buildMesh();
  mesh.material.uniforms.older.value=mesh.material.uniforms.newer.value=texture;
  expiry();
  draw();
  return true;
}
function rebuild(moving=false){
  clearTimeout(refresh);
  if(!moving)cancelGuard();
  const frame=frameBounds(),request=++generation;
  if(moving)leadFrame(frame);
  const wait=requirements(frame);
  if(wait){
    wait.then(()=>{if(request===generation&&(!moving||!motionFrame))rebuild(moving)}).catch(()=>{
      if(request===generation)tileError();
    });
    return;
  }
  el("tileError")?.remove();
  // Roll the overlapping pixels into the next surface at an integral
  // offset. Draw only the newly exposed edges, plus a seam guard.
  const overlap=moving&&frame.shift?{source:atlas,...frame.shift}:null;
  if(!moving)dropView();
  else if(job||spare)cancelGuard();
  else if(!returnView){
    returnView=keepView();
    if(returnView){texture=null;atlas=null;expiry()}
  }
  box=frame;box.cx=lng;box.cy=lat;
  builtSpan=span;builtTilt=tilt;builtAz=az;
  buildMesh();
  paint(false,true,overlap);
  if(overlap&&returnView?.atlas!==overlap.source)overlap.source.width=0;
}
const pastel=colors.map(c=>{
  if(!/^#[0-9a-f]{6}$/i.test(c))return c;
  const rgb=c.slice(1).match(/../g).map(h=>parseInt(h,16));
  return "rgb("+rgb.map((v,i)=>Math.round(.43*v+.57*[250,244,225][i])).join(",")+")";
});
const dark=()=>document.body.classList.contains("night");
let muted=false,politicalState;
function politics(value){
  value=!!value;
  if(value===muted)return;
  if(value){politicalState=[borders,stars,highlight];borders=stars=highlight=false;chosen=null}
  else [borders,stars,highlight]=politicalState;
  muted=value;
  for(const [id,on] of [["borders",borders],["capitals",stars],["delta",highlight]])el(id).classList.toggle("on",on);
}
const paper=document.createElement("canvas");
paper.width=paper.height=128;
const fibre=paper.getContext("2d"),grain=fibre.createImageData(128,128);
let seed=19;
for(let i=0;i<grain.data.length;i+=4){
 seed=(1664525*seed+1013904223)>>>0;
 grain.data.set([98,65,27,seed%28],i);
}
fibre.putImageData(grain,0,0);
function inFrame(rows,{x,y,w,h}){
  return rows.slice().reverse().filter(r=>r.x1>=x&&r.x0<=x+w&&r.y1>=y-h&&r.y0<=y);
}
// Rasterize the normal 1453 view on the same canvas as later frames.
// Start land while we wait for the terrain tiles. Let the graphics queue
// process the upload and mip chain during research UI and mesh setup.
let staged=null;
function startSurface(){
  if(!gl?.stage||!tiles?.initialView||tiles.firstLayer?.warm)return null;
  const frame=frameBounds();
  if(!tiles.matches?.(frame))return null;
  const style={box:frame,S,span,design:"A",space:"explore",soil:"#E9E3D5",
    borders:true,highlight:true,tint:pastel};
  const a=raster(...textureSize(frame,S,small,dpr,gl.capabilities.maxTextureSize));
  const tex=new T.CanvasTexture(a);
  tex.anisotropy=2;
  performance.mark("atlas-surface-start");
  gl.reserve(tex);
  const g=a.getContext("2d",{alpha:false}),land=visibleLand(frame);
  if(!small)ground(g,land,style);
  return {a,g,frame,style,land,tex};
}
// A worker rasterises the same full-resolution surface without blocking input.
// The main thread keeps the geometry for picking, labels and camera motion.
async function openingBitmap({a,style},group){
  if(typeof OffscreenCanvas==="undefined"||typeof Worker==="undefined")return;
  let worker,timer,images;
  try{
    const {x,y,w,h}=style.box,list=inFrame(group,style.box);
    const dynasty=list.indexOf(group[0]);
    if(dynasty<0)return;
    worker=new Worker("./src/navigation.js?v=20.11");
    const result=new Promise(resolve=>{
      worker.onerror=worker.onmessageerror=()=>resolve(null);
      worker.onmessage=e=>resolve(e.data);
      timer=setTimeout(()=>resolve(null),1800);
    });
    const rows=list.map(({p,c,alternate})=>({shape:shapes.get(p),c,alternate}));
    const gains=changes[1453].map(([id,n,a])=>[id,n,a,shapes.get(book[id].p)]);
    images=await Promise.all([imgs[1],imgs[3]].map(im=>createImageBitmap(im)));
    worker.postMessage({opening:true,width:a.width,height:a.height,style:{...style,box:{x,y,w,h}},
      rows,changes:gains,land:fine,dynasty,images},images);
    return await result;
  }catch{return null}
  finally{clearTimeout(timer);worker?.terminate();images?.forEach(im=>im.close())}
}
async function finishSurface(surface){
  const {g,frame,style,land,tex}=surface;
  const rows=epochs[toIndex(1453)][3];
  const bitmap=small&&await openingBitmap(surface,rows);
  if(bitmap){
    g.drawImage(bitmap,0,0);bitmap.close();
    performance.mark("atlas-opening-worker");
  }else{
    if(small)ground(g,land,style);
    geography(g,style,inFrame(rows,frame),imgs,rows[0],changes[1453],book);
    shoreline(g,land,style.S);
  }
  performance.mark("atlas-upload-start");
  gl.stage(tex);
  performance.mark("atlas-upload-end");
  staged=surface;
}
function discardStage(){
  if(!staged)return;
  staged.tex.dispose();
  staged.a.width=0;
  staged=null;
}
function mapColors(){
  const design=document.body.dataset.design, safe=document.body.classList.contains("safe19");

  const night=dark(),space=document.body.dataset.space;
  const choices=safe?["#90c2e7","#efba69","#a4d7c7","#e3adcc","#e0d999","#b4b3d9"]:
    design==="B"?["#d5d8ca","#d9dccf","#dddfd2","#cdd4c8"]:
    design==="C"?["#d3b989","#d8a88b","#acae87","#b9a492","#d6cd9d","#aab8a6"]:null;
  const tint=night?colors:choices?colors.map((_,i)=>choices[i%choices.length]):pastel;
  const soil=night?"#46575a":space==="research"?"#e5e5df":space==="networks"?"#e5e3dc":"#E9E3D5";

  return {design,safe,night,space,soil,tint};
}
function layer(side = 0, overlap=null) {
  const {design,safe,night,space,soil,tint}=mapColors();
  const {x,y,w,h}=box;
  const style={box,S,span,design,safe,night,space,soil,tint,borders,highlight,draggingTimeline,
    compare:lab?.compare(),heat:lab?.heat()};
  const [width,height]=textureSize(box,S,small,dpr,gl?gl.capabilities.maxTextureSize:4096,draggingTimeline);
  const primary=!atlas&&!side&&!chosen&&!draggingTimeline&&!lab?.split()&&!lab?.compare()&&idx===toIndex(1453);
  const key=[design,safe,night,space,borders,highlight,x,y,w,h,S,span,tilt,az,dpr,lab?.english()];
  if(staged){
    const {a,g,frame}=staged;
    if(primary&&lab?.plainSurface()&&design==="A"&&!safe&&!night&&borders&&highlight&&
       !el("territory").value&&S===staged.style.S&&frame.source===fine&&width===a.width&&
       height===a.height&&frame.x===x&&frame.y===y&&frame.w===w&&frame.h===h){
      box.source=fine;box.land=staged.land;
      tiles.firstLayer?.(a,g,key,true);
      performance.mark("atlas-surface-hit");
      return a;
    }
    discardStage();
  }
  const a=raster(width,height),g=a.getContext("2d",{alpha:false}),land=visibleLand(box);
  if(primary&&tiles?.firstLayer?.(a,g,key))return a;
  if(overlap && width===overlap.source.width && height===overlap.source.height){
    const {source,dx,dy}=overlap;
    const left=Math.max(0,dx)+3,top=Math.max(0,dy)+3;
    const w=width-Math.abs(dx)-6,h=height-Math.abs(dy)-6;
    if(w>0&&h>0){
      g.drawImage(source,dx,dy);
      g.beginPath();g.rect(0,0,width,height);g.rect(left,top,w,h);g.clip("evenodd");
    }
  }
  ground(g,land,style);
  let list = inFrame(epochs[idx][3],box);
  if (lab?.compare())
    list = list.filter((r) => !r.alternate && r.id !== "dynasty");
  geography(g,style,list,imgs,ott(idx)?epochs[idx][3][0]:null,changes[yearOf(idx)]||[],
    book,book[el('territory').value],chosen,paper);
  lab?.overlay(g, side, S, land);
  shoreline(g,land,S);
  lab?.landscape(g, S, box);
  return a;
}
let pendingPaint=0, builtSpan,builtTilt, motionFrame=0;
function requestPaint(blend=true){
  dropView();
  if(!ready)return;
  cancelAnimationFrame(pendingPaint);
  pendingPaint=requestAnimationFrame(()=>paint(blend));
}
// A finished or interrupted transition must not retain a second full raster.
// Redirect the shader before disposal so Three.js cannot re-upload it.
function releasePrevious(){
  if(oldTex){
    mesh.material.uniforms.older.value=texture;
    oldTex.dispose();
    oldTex=null;
  }
  if(oldAtlas && oldAtlas!==atlas)oldAtlas.width=0;
  oldAtlas=null;
}
function paint(blend = true,freshGeometry=false,overlap=null) {
  if(!freshGeometry)dropView();
  cancelAnimationFrame(pendingPaint);pendingPaint=0;
  if (!ready) return;
  cancelAnimationFrame(anim);
  releasePrevious();
  blend=!!(!pane && blend && atlas && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const reusable=!blend && texture ? [texture.image.width,texture.image.height] : null;
  if(blend){
    oldAtlas=atlas;
    oldTex=texture;
  }else{
    // Preserve matching GPU storage for consecutive unblended paints.
    if(texture && texture.generateMipmaps===draggingTimeline){texture.dispose();texture=null;}
    if(atlas&&!overlap)atlas.width=0;
  }
  secondTex?.dispose();
  if(second)second.width=0;
  atlas = layer(0,overlap);
  const prepared=staged?.tex;
  staged=null;
  second = lab?.split() ? layer(1) : null;
  secondTex = gl && second ? new T.CanvasTexture(second) : null;
  if (gl) {
    if(freshGeometry)mesh.userData.wet=lab?.hydrology();
    else if (lab?.hydrology() || mesh.userData.wet) {
      const { x, y, w, h } = box,
        pos = mesh.geometry.attributes.position;
      if (x < 27.65 && x + w > 26.99 && y > 37.44 && y - h < 38.04) {
        for (let i = 0; i < pos.count; i++) {
          const a = x + w / 2 + pos.getX(i) / k,
            b = y - h / 2 + pos.getY(i);
          if (a > 26.99 && a < 27.65 && b > 37.44 && b < 38.04)
            pos.setZ(i, elevation(a, b));
        }
        pos.needsUpdate = true;
      }
      mesh.userData.wet = lab?.hydrology();
    }
    mesh.material.uniforms.sweep.value =
      blend && lab?.local() ? Math.sign(prevIdx - idx) : 0;
    if(texture && reusable && reusable[0]===atlas.width && reusable[1]===atlas.height){
      texture.image=atlas;
      texture.needsUpdate=true;
    }else{
      if(!blend)texture?.dispose();
      texture = prepared || new T.CanvasTexture(atlas);
    }
    texture.anisotropy = draggingTimeline?1:2;
    if(draggingTimeline){
      texture.generateMipmaps=false;
      texture.minFilter=texture.magFilter;
    }
    mesh.material.uniforms.older.value = oldTex || texture;
    mesh.material.uniforms.newer.value = texture;
  }
  if (!blend) {
    fade = 1;
    prevIdx = idx;
    draw();
    return;
  }
  let start = performance.now(),
    ms = draggingTimeline ? 180 : lab?.local() ? 850 : 600;
  function tick(t) {
    fade = ease(clamp((t - start) / ms, 0, 1));
    draw();
    if (fade < 1) anim = requestAnimationFrame(tick);
    else {prevIdx=idx;releasePrevious()}
  }
  anim = requestAnimationFrame(tick);
}
function project(x, y) {
  let a = (x - lng) * k,
    b = y - lat,
    c = Math.cos(az),
    s = Math.sin(az);
  return [
    CX + S * (a * c - b * s),
    CY -
      S * ((a * s + b * c) * Math.cos(tilt) + elevation(x, y) * Math.sin(tilt)),
  ];
}
function delta(dx, dy) {
  let a = dx / S,
    b = -dy / (S * Math.cos(tilt)),
    s = Math.sin(az),
    c = Math.cos(az);
  return [(a * c + b * s) / k, b * c - a * s];
}
function where(x, y) {
  let [a, b] = delta(x - CX, y - CY);
  for (let i = 0; i < 4; i++)
    [a, b] = delta(
      x - CX,
      y - CY + elevation(lng + a, lat + b) * S * Math.sin(tilt),
    );
  return [lng + a, lat + b];
}
function draw() {
  if (!ready || !atlas) return;
  lastDrawn=cameraState();
  let { x, y, w, h } = box,
    a = (x + w / 2 - lng) * k,
    b = y - h / 2 - lat,
    c = Math.cos(az),
    s = Math.sin(az);
  if (gl) {
    cam.left = -CX / S;
    cam.right = (W - CX) / S;
    cam.top = CY / S;
    cam.bottom = (CY - H) / S;
    cam.position.set(0, -420 * Math.sin(tilt), 420 * Math.cos(tilt));
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    mesh.rotation.z = az;
    mesh.position.set(a * c - b * s, b * c + a * s, 0);
    mesh.material.uniforms.f.value = fade;
    mesh.material.uniforms.rightMap.value = secondTex || texture;
    mesh.material.uniforms.cut.value = second
      ? flat.width * lab.fraction()
      : -1;
    gl.render(scene, cam);
  } else {
    let g = flat.getContext("2d");
    g.resetTransform();
    g.clearRect(0, 0, flat.width, flat.height);
    g.scale(dpr, dpr);
    g.translate(CX, CY);
    g.rotate(-az);
    if (oldAtlas && fade < 1)
      g.drawImage(oldAtlas, (x - lng) * k * S, (lat - y) * S, w * k * S, h * S);
    g.globalAlpha = fade;
    g.drawImage(atlas, (x - lng) * k * S, (lat - y) * S, w * k * S, h * S);
    g.globalAlpha = 1;
  }
  if (!gl && second) {
    let g = flat.getContext("2d");
    g.save();
    g.resetTransform();
    g.beginPath();
    g.rect(flat.width * lab.fraction(), 0, flat.width, flat.height);
    g.clip();
    g.scale(dpr, dpr);
    g.translate(CX, CY);
    g.rotate(-az);
    g.drawImage(second, (x - lng) * k * S, (lat - y) * S, w * k * S, h * S);
    g.restore();
  }
  el("divider").hidden = !second;
  if (second) el("divider").style.left = lab.fraction() * 100 + "%";
  ctx.clearRect(0, 0, W, H);
  hit = [];
  if (prevIdx !== idx && fade < 1) labels(prevIdx, 1 - fade, false);
  labels(idx, prevIdx === idx ? 1 : fade, true);
  lab?.markers(ctx, project);
  el("comp").style.transform =
    "rotate(" + Math.atan2(-s, c * Math.cos(tilt)) + "rad)";
  const viewLabel=(tilt ? "2" : "3") + (lab?.english() ? "D" : "B");
  if(el("view").textContent!==viewLabel)el("view").textContent=viewLabel;
  let km = (111.32 * Math.cos((lat * Math.PI) / 180)) / (k * S),
    m =
      [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000]
        .filter((v) => v / km < 112)
        .pop() || 1;
  el("scale").style.width = m / km + "px";
  const scaleLabel="≈ "+m+" km";
  if(el("scale").textContent!==scaleLabel)el("scale").textContent=scaleLabel;
}
// Cache only label ownership at the exact same world coordinate. Separate
// entries cover the incoming and outgoing years during a cross-fade. Pointer
// picking and research queries always use the original paths.

function ownsLabel(list,r,slot,x,y){
  const labelOwners=box.owners??=new WeakMap();
  let entry=labelOwners.get(list);
  if(!entry || entry.land!==box.land || entry.source!==fine){
    entry={land:box.land,source:fine,points:new WeakMap()};
    labelOwners.set(list,entry);
  }
  let tests=entry.points.get(r);
  if(!tests){tests=[];entry.points.set(r,tests)}
  const last=tests[slot];
  if(last && last.x===x && last.y===y)return last.hit;
  const hit=pick.isPointInPath(r.p,x,y,"evenodd")&&displayed(list,x,y,true)===r;
  tests[slot]={x,y,hit};
  return hit;
}
function labels(i, alpha, live) {
  if (lab?.local()) return;
  let list = epochs[i][3]
      .slice()
      .sort(
        (a, b) =>
          (b === chosen) - (a === chosen) ||
          b.star - a.star ||
          Math.abs(a.x - lng) - Math.abs(b.x - lng),
      ),
    used = [];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  function ok(u, v, r, h) {
    return (
      (pane || small || u - r > W * 0.02 + 280) &&
      u > r &&
      u < W - r &&
      v > (pane?14:small ? 148 : 74) &&
      v < H - (pane?14:99) &&
      !used.some(
        ([x, y, w, t]) =>
          Math.abs(x - u) < r + w + 3 && Math.abs(y - v) < h + t + 3,
      )
    );
  }
  const limit=(pane?Math.max(14,Math.round(W*H/18500)):small?7:19)*(span<12?2:1)*(document.body.dataset.design==="B"?.65:1);
  function label(t, u, v, sz, big, r) {
    if(used.length>=limit&&r!==chosen)return false;
    ctx.font =
      (big ? "bold " : "600 ") + sz + "px " + (big ? "Georgia" : "system-ui");
    let w = ctx.measureText(t).width / 2;
    if (!ok(u, v, w, sz * 0.52)) return false;
    used.push([u, v, w, sz * 0.52]);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = dark()?"#10202ad9":"#faf9f5de";
    ctx.strokeText(t, u, v);
    ctx.fillStyle = !dark()?"#283735":big ? "#fff3d3" : r.star ? "#ffe098" : "#f6f1e6";
    ctx.fillText(t, u, v);
    if (live) hit.push([u, v, w + 2, sz * 0.6, r, t, sz, big]);
    return true;
  }
  if (stars)
    for (let r of list) {
      if (!r.city) continue;
      let [u, v] = project(r.x, r.y);
      if (!Number.isFinite(v) || u < 0 || u > W || v < 0 || v > H) continue;
      if (!pane && (
        (!small && u < W * 0.02 + 272) ||
        (u > W * 0.98 - 48 && v < 430) ||
        v < (small ? 142 : 72) ||
        v > H - 103)
      )
        continue;
      if (
        used.some(
          ([x, y, w, h]) => Math.abs(x - u) < w + 3 && Math.abs(y - v) < h + 3,
        ) &&
        r !== chosen
      )
        continue;
      let l = r.star ? 8 : 4;
      ctx.beginPath();
      if (r.star)
        for (let j = 0; j < 10; j++) {
          let a = (j * Math.PI) / 5,
            d = j % 2 ? l * 0.47 : l;
          ctx.lineTo(u + Math.sin(a) * d, v - Math.cos(a) * d);
        }
      else ctx.arc(u, v, l, 0, Math.PI * 2);
      ctx.closePath();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = "#102333";
      ctx.stroke();
      ctx.fillStyle = r.star ? "#ffcd64" : "#fffae8";
      ctx.fill();
      if (live) hit.push([u, v, l + 5, l + 5, r]);
      used.push([u, v, l, l]);
      if(pane&&!r.star&&used.length>limit*.48)continue;
      if (!r.star && span > 125 && r !== chosen) continue;
      for (let d of [-1, 1])
        if (label(r.city, u, v + d * (l + 11), r.star ? 13 : 11, false, r))
          break;
    }
  if (borders)
    for (let r of list) {
      if (
        r.x1 < box.x ||
        r.x0 > box.x + box.w ||
        r.y1 < box.y - box.h ||
        r.y0 > box.y
      )
        continue;
      if (r.alternate || (used.length>=limit && r!==chosen)) continue;
      let name =
        lab?.english() && (r.source || r.id === "dynasty")
          ? (r.source || "Ottoman Empire").toUpperCase()
          : r.n
              .replace(" • Bizans", "")
              .replace("İmparatorluğu", "İmp.")
              .replace("Krallığı", "Kr.")
              .replace("Anadolu Selçukluları", "Selçuklular")
              .toLocaleUpperCase("tr");
      if(lab?.english() && name==="ROMA İMP.") name="ROMAN EMPIRE";
      let size = clamp(((r.x1 - r.x0) * k * S) / 16, 11, 19);
      if ((r.x1 - r.x0) * k * S < name.length * 5 && r !== chosen) continue;
      let slot = 0;
      for (let [x, y] of [
        [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2],
        [r.x, r.y - 37 / S],
        [r.x + 1, r.y + 39 / S],
        [lng, lat],
        [r.x - 2, r.y - 1],
        [r.x + 2, r.y + 1],
        [r.lx ?? r.x, r.ly ?? r.y],
      ]) {
        ++slot;
        const p=project(x,y);
        if (
          !ok(...p,0,0) ||
          !ownsLabel(epochs[i][3],r,slot,x,y)
        )
          continue;
        if (label(name, ...p, size, true, r)) {
          break;
        }
      }
    }
  for (let r of natural) {
    if (
      r.t === "Kıta" ||
      r.size < span * span * 0.007 ||
      r.size > span * span * 0.6
    )
      continue;
    let [u, v] = project(r.x, r.y);
    if (!ok(u, v, 56, 10) || displayed(epochs[i][3], r.x, r.y,true)) continue;
    ctx.font = "italic 13px Georgia";
    let w = ctx.measureText(r.n).width / 2;
    if (!ok(u, v, w, 9)) continue;
    ctx.fillStyle = "#ccdbd2";
    ctx.strokeStyle = "#172e36bd";
    ctx.lineWidth = 2.4;
    ctx.strokeText(r.n, u, v);
    ctx.fillText(r.n, u, v);
    used.push([u, v, w, 9]);
  }
  if (span < 55)
    for (let [n, x, y] of [
      ["K A R A D E N İ Z", 35.1, 43.3],
      ["A K D E N İ Z", 27.4, 34.1],
      ["H A Z A R", 51.1, 42.5],
    ]) {
      let [u, v] = project(x, y);
      if (ok(u, v, 58, 8)) {
        ctx.font = "italic 13px Georgia";
        ctx.fillStyle = "#9dc4cc";
        ctx.fillText(n, u, v);
      }
    }
  ctx.restore();
}
el("seek").oninput = (e) => {
  let value = e.target.value.trim().toLocaleLowerCase("tr");
  for (let b of el("legend").children)
    b.hidden = !b.dataset.search.includes(value);
};
function stop() {
  clearInterval(timer);
  timer = null;
  el("play").textContent = "▶︎";
}
let draggingTimeline = false,
  queue;
function detail() {
  $("aside").classList.toggle("active", !!chosen);
  el("detail").hidden = !chosen;
  if (chosen) {
    switchPanel(chosen);
    el("fit").hidden = false;
    el("city").hidden = !chosen.city;
    el("kind").textContent = idx === last ? "ÜLKE BİLGİSİ" : "SİYASİ ALAN";
    $("#detail h3").textContent = chosen.n;
    el("city").textContent =
      (chosen.star ? "★ " : "● ") + chosen.city + " · Merkeze git";
    el("note").textContent = chosen.info;
    $("aside").scrollTop = 0;
  }
}
function select(r) {
  el("siteinfo").textContent = "";
  stop();
  chosen = r;
  el("probe").hidden = true;
  if (r) $("aside").classList.remove("fold");
  else $("aside").classList.add("fold");
  detail();
  paint();
}
async function update(i) {
  if (!ready) return;
  if(draggingTimeline && i===idx){++ticket;return}
  if (!ott(i)) {
    el("territory").value = "";
    regionHistory();
  }
  el("siteinfo").textContent = "";
  let seq = ++ticket;
  if(!full && i!==toIndex(1453)){
    const ok=await ensureWorld();
    if(seq!==ticket)return;
    if(!ok){stop();lab?.halt();lab?.sync(idx);setTime();return}
  }
  await prepare(i);
  if (seq !== ticket) return;
  incorporate(i);
  prevIdx = idx;
  idx = i;
  lab?.sync(idx,draggingTimeline);
  let [y, t, m, list] = epochs[i];
  chosen = chosen ? list.find((r) => r.id === chosen.id) || null : null;
  if(draggingTimeline){setTime();paint(false);return}
  detail();
  el("count").textContent = ott(i)
    ? yearOf(i) >= 1920
      ? "MİLLÎ MÜCADELE"
      : "OSMANLI · YIL SONU"
    : i === last
      ? "GÜNCEL"
      : i === 4 || i === 7
        ? "TARİHÎ ALTLIK"
        : "YAKLAŞIK SINIRLAR";
  $("h1").textContent = y;
  $("#base h2").textContent = t;
  el("story").textContent = m;
  el("mini").textContent =
    m.split(/(?<=[a-zçğışü])\. /)[0].replace(/\.$/, "") + ".";
  setTime();
  el("legend").replaceChildren();
  el("seek").value = "";
  el("tally").textContent =
    list.filter((z) => !z.alternate).length +
    " siyasi alan · " +
    list.filter((z) => z.city).length +
    " merkez";

  for (let r of list
    .slice()
    .sort(
      (a, b) =>
        (b.id === "dynasty") - (a.id === "dynasty") ||
        b.star - a.star ||
        a.n.localeCompare(b.n, "tr"),
    )) {
    let b = document.createElement("button"),
      ico = document.createElement("i"),
      n = document.createElement("b"),
      c = document.createElement("span");
    ico.style.background = colors[r.c];
    n.textContent = r.n;
    c.textContent = (r.star ? "★ " : "") + r.city;
    b.append(ico, n, c);
    b.onclick = () => {
      select(r);
      if (
        r.x0 > lng + span / 2 ||
        r.x1 < lng - span / 2 ||
        r.y0 > lat + span * 0.33 ||
        r.y1 < lat - span * 0.33
      )
        fit([r]);
    };
    b.dataset.search = (
      r.n +
      " " +
      r.city +
      " " +
      (r.source || "")
    ).toLocaleLowerCase("tr");
    el("legend").append(b);
  }
  [...el("years").children].forEach((a) =>
    a.classList.toggle("on", +a.dataset.i === i),
  );
  el("probe").hidden = true;
  $("aside").scrollTop = 0;
  if(!atlas)rebuild();else paint(prevIdx!==idx);
}
const stops = [
  ...Array.from({ length: 15 }, (_, j) => j),
  ...years.map(toIndex),
  638,
  639,
  640,
  641,
  642,
];
const steps = Array.from(
  new Set([...stops, ...Object.keys(stories).map(Number).map(toIndex)]),
).sort((a, b) => a - b);
const keyYears = [
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  ...[
    1299, 1300, 1326, 1331, 1340, 1354, 1361, 1389, 1396, 1402, 1413, 1451,
    1453, 1461, 1462, 1473, 1512, 1514, 1516, 1517, 1520, 1526, 1534, 1541,
    1571, 1590, 1596, 1600, 1639, 1669, 1683, 1686, 1699, 1718, 1739, 1774,
    1829, 1878, 1882, 1912, 1913, 1918, 1919, 1920, 1921, 1922,
  ].map(toIndex),
  639,
  640,
  641,
  642,
];
const pct = (i) =>
  i < 15
    ? (i / 15) * 14
    : i <= 638
      ? 14 + ((i - 15) / 623) * 78
      : 92 + (i - 638) * 2;
const fromPct = (p) =>
  Math.round(
    p < 14
      ? (p * 15) / 14
      : p <= 92
        ? 15 + ((p - 14) * 623) / 78
        : 638 + (p - 92) / 2,
  );
function regionList(y) {
  let list = el("records");
  list.replaceChildren();
  list.hidden = !ott(idx);
  if (list.hidden) return;
  let rows = changes[y] || [],
    evs = events[y] || [];

  let intro = document.createElement("div");
  intro.className = "stamp";
  intro.textContent = reign(y) + " · Dünya katmanı açık";
  list.append(intro);
  if (rows.length) {
    let h = document.createElement("div");
    h.className = "capt";
    h.textContent = "Bölge değişimleri · " + rows.length;
    list.append(h);
  }
  for (let [k, n, action, msg, url, note, status, other] of rows) {
    let d = document.createElement("details"),
      b = document.createElement("summary"),
      p = document.createElement("p");
    b.textContent = (action === "gain" ? "+ " : "− ") + n;
    b.className = action;
    p.textContent = msg;
    d.append(b, p);
    if (note || status !== "confirmed") {
      let a = document.createElement("p");
      a.style.color = "#ffdd99";
      a.textContent = note || "Kaynaklarda tarihleme farkı var.";
      d.append(a);
    }
    let z = document.createElement("button");
    z.textContent = "Bölgeye yaklaş";
    z.onclick = () => fit([book[k]]);
    d.append(z);
    if (url && url.startsWith("https://")) {
      let a = document.createElement("a");
      a.href = url;
      a.rel = "noreferrer";
      a.target = "_blank";
      a.textContent = "Kaynak";
      d.append(a);
    }
    if (other) {
      let a = document.createElement("p");
      a.textContent = other;
      d.append(a);
    }
    list.append(d);
  }
  if (evs.length) {
    let l = document.createElement("div");
    l.className = "capt";
    l.textContent = "Olaylar ve kaynaklar";
    list.append(l);
    for (let [n, url] of evs) {
      let a = document.createElement(
        url?.startsWith("https://") ? "a" : "span",
      );
      a.textContent = n;
      if (a.tagName === "A") {
        a.href = url;
        a.target = "_blank";
        a.rel = "noreferrer";
      }
      a.className = "event";
      list.append(a);
    }
  }
  if (y === 1922) {
    let a = document.createElement("a");
    a.className = "event";
    a.textContent = "Saltanatın kaldırılması · TBMM";
    a.href =
      "https://cdn.tbmm.gov.tr/TbmmWeb/Yayinlar/Dosya/48c13cef-de28-4a24-ae5a-01866e7c77c7.pdf#page=12";
    a.target = "_blank";
    a.rel = "noreferrer";
    list.append(a);
  }
}
const histories = {};
for (let y of years)
  for (let row of changes[y]) {
    let [key, name] = row;
    if (!histories[key]) histories[key] = { name, rows: [] };
    histories[key].rows.push([y, row]);
  }
function zoneOptions() {
  for (let k of Object.keys(histories).sort((a, b) =>
    histories[a].name.localeCompare(histories[b].name, "tr"),
  )) {
    let o = document.createElement("option");
    o.value = k;
    o.textContent = histories[k].name;
    el("territory").append(o);
  }
  el("territory").onchange = async () => {
    if(!zonesReady){
      try{await restoreZones()}catch{tileError();return}
    }
    regionHistory();
    let k = el("territory").value;
    if (k) fit([book[k]]);
    else paint();
  };
}
function regionHistory() {
  let box = el("history");
  box.replaceChildren();
  let k = el("territory").value;
  if (!k) return;
  let rows = histories[k].rows;
  for (let [y, row] of rows) {
    let b = document.createElement("button");
    b.textContent = y + " · " + (row[2] === "gain" ? "Kazanım" : "Kayıp");
    b.className = row[2];
    b.onclick = async () => {
      stop();
      chosen = null;
      await update(toIndex(y));
      let d =
        el("records").querySelectorAll("details")[changes[y].indexOf(row)];
      if (d) {
        d.open = true;
        d.scrollIntoView({ block: "nearest" });
      }
    };
    box.append(b);
  }
}
zoneOptions();
let announceTimer;
function setTime() {
  clearTimeout(announceTimer);
  announceTimer=setTimeout(()=>{
    const status=el("announce");
    if(status)status.textContent=(lab?.english()?"Map year ":"Harita yılı ")+el("current").textContent;
  },250);
  if(!draggingTimeline)el("slider").value = pct(idx);
  const stamp=lab?.english()?(idx===last?"Today":epochs[idx][0].replace(/^MÖ (.+)$/,"$1 BCE")):epochs[idx][0];
  el("slider").setAttribute("aria-valuetext", stamp);
  el("current").textContent = stamp;
  el("ticks").style.setProperty("--fill", pct(idx) + "%");
  el("stampyear").value = ott(idx) ? yearOf(idx) : "";
  if(draggingTimeline)return; // Rebuild the event panel once on release.
  el("stampyear").placeholder = stamp;
  el("jump").value = keyYears.includes(idx) ? idx : "";
  el("delta").disabled = !ott(idx);
  el("delta").classList.toggle("on", highlight && ott(idx));
  el("hint").textContent = lab?.english() ? "Right-drag to rotate · Scroll to zoom · Click to inspect" : lab?.hydrology()
    ? "Bir nokta seçin · Sağ tuşla döndürün · Tekerlekle yakınlaşın"
    : ott(idx)
    ? "Bölgeyi seçerek geçmişini görün · Oklarla sınır değişimlerine geçin"
    : "Bir devleti seçin · Sağ tuşla döndürün · Tekerlekle yakınlaşın";
  if (ott(idx) && highlight)
    el("key").innerHTML =
      '<i style="background:#20c3a8"></i> Kazanım　 <i style="background:#ee8641"></i> Kayıp';
  else el("key").textContent = "★ Ana merkez　● Diğer merkez";
  if(lab?.english()) el("key").textContent=ott(idx)&&highlight?"Gain · Loss":"★ Main centre　● Other centre";
  el("zoneWrap").hidden = !ott(idx);
  el("warning").hidden = !ott(idx);
  el("warning").textContent =
    yearOf(idx) >= 1516 && yearOf(idx) < 1913
      ? "Bölge modeli · Özellikle çöllerde sınırlar yaklaşık."
      : "Bölge modeli · Yerel sınırlar yaklaşık.";
  regionList(yearOf(idx));
}
function leap(i, dir, arr = stops) {
  return dir > 0
    ? (arr.find((a) => a > i) ?? last)
    : (arr.findLast((a) => a < i) ?? 0);
}
function jump(i) {
  lab?.halt();
  stop();
  i = clamp(i, 0, last);
  if (ready) update(i);
}
for (let i of stops) {
  let t = document.createElement("i");
  t.style.left = pct(i) + "%";
  el("ticks").append(t);
}
for (let [i, cl] of [
  [0, ""],
  [7, "minor"],
  [15, "mid"],
  [toIndex(1402), "minor"],
  [toIndex(1453), ""],
  [toIndex(1541), "minor"],
  [toIndex(1600), "mid"],
  [toIndex(1699), "extra"],
  [toIndex(1774), "minor"],
  [toIndex(1878), "mid"],
  [last, ""],
]) {
  let b = document.createElement("button");
  b.textContent = epochs[i][0];
  b.style.left = pct(i) + "%";
  b.dataset.i = i;
  b.className = cl;
  b.onclick = () => jump(i);
  el("years").append(b);
}
for (let i of keyYears) {
  let a = document.createElement("option");
  a.value = i;
  a.textContent = epochs[i][0] + " · " + epochs[i][1];
  el("jump").append(a);
}
el("jump").onchange = (e) => {
  if (e.target.value !== "") jump(+e.target.value);
};
el("stampyear").onchange = (e) => {
  let v = +e.target.value;
  if (Number.isInteger(v) && v >= 1299 && v <= 1922) jump(toIndex(v));
  else e.target.value = ott(idx) ? yearOf(idx) : "";
};
el("stampyear").onkeydown = (e) => {
  if (e.key === "Enter") e.target.blur();
};
el("slider").max = 100;
el("slider").step = 0.001;
el("slider").onpointerdown = () => {
  draggingTimeline = true;
  stop();
};
function finishTimeline(){
  if(!draggingTimeline)return;
  draggingTimeline=false;
  cancelAnimationFrame(queue);
  jump(fromPct(+el("slider").value));
}
for(const event of ["pointerup","pointercancel","blur"])window.addEventListener(event,finishTimeline);
el("slider").oninput = (e) => {
  cancelAnimationFrame(queue);
  let i = fromPct(+e.target.value);
  queue = requestAnimationFrame(() => {
    jump(i);
  });
};
el("slider").onkeydown = (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    jump(idx + (["ArrowLeft", "ArrowDown"].includes(e.key) ? -1 : 1));
  }
};
on("prev", () => jump(leap(idx, -1)));
on("next", () => jump(leap(idx, 1)));
on("play", () => {
  lab?.halt();
  if (timer) return stop();
  if (idx === last) update(0);
  el("play").textContent = "Ⅱ";
  timer = setInterval(() => {
    update(leap(idx, 1, steps));
    if (idx === last) stop();
  }, 3700);
});
on("delta", () => {
  highlight = !highlight;
  setTime();
  paint();
});
on("minusYear", () => jump(idx - 1));
on("plusYear", () => jump(idx + 1));
on("show", () => $("aside").classList.remove("fold"));
on("hide", () => $("aside").classList.add("fold"));
on("about", () => {
  stop();
  if(lab?.english()){
    const info=document.getElementById("ms").parentElement;
    document.querySelector("aside").classList.remove("fold");
    info.open=true;info.scrollIntoView();return;
  }
  $("dialog").showModal();
});
on("close", () => $("dialog").close());
on("capitals", () => {
  stars = !stars;
  el("capitals").classList.toggle("on", stars);
  draw();
});
on("borders", () => {
  borders = !borders;
  el("borders").classList.toggle("on", borders);
  paint();
});
on("back", () => select(null));
on("clear", () => (el("probe").hidden = true));
function place(x, y, z, angle = 0, pitch = 0.35) {
  dropView();
  ++generation;
  cancelAnimationFrame(motionFrame);motionFrame=0;
  motionKind="";
  if(tiles&&!tiles.fullDEM)tiles.ensureDEM().catch(tileError);
  cancelAnimationFrame(move);
  clearTimeout(refresh);
  let start = performance.now(),
    a = lng,
    b = lat,
    c = span,
    d = az,
    e = tilt;
  z = clamp(z, 0.002, 390);
  const orbit=x===a&&y===b&&pitch===e&&canGuard()&&
    ((z===c&&d!==angle)||(z>c&&z<=c*1.6&&d===angle));
  if(orbit){
    motionKind=d===angle?"zoom":"turn";
    anchor=[lng,lat];
    prepareGuard(motionKind);
  }
  if (small) $("aside").classList.add("fold");
  function step(t) {
    let p = matchMedia("(prefers-reduced-motion: reduce)").matches?1:ease(clamp((t - start) / 560, 0, 1));
    lng = lerp(a, x, p);
    lat = lerp(b, y, p);
    span = c * Math.pow(z / c, p);
    az = lerp(d, angle, p);
    tilt = gl ? lerp(e, pitch, p) : 0;
    scale();
    if(orbit&&p<1){
      if(!motionFrame)motionFrame=requestAnimationFrame(showMotion);
    }else if (p === 1 || !visible()){
      cancelAnimationFrame(motionFrame);motionFrame=0;
      rebuild();
    }
    else draw();
    if (p < 1) move = requestAnimationFrame(step);
  }
  move = requestAnimationFrame(step);
}
// The camera target is offset towards the open map, away from the panel.
// Test the true viewport corners instead of mirroring the longer half.
function viewBounds(){
  const [a,b]=delta(W/2-CX,H/2-CY);
  const u=W/(2*S),v=H/(2*S*Math.cos(tilt));
  const c=Math.abs(Math.cos(az)),s=Math.abs(Math.sin(az));
  const dx=(u*c+v*s)/k,dy=u*s+v*c;
  return {l:Math.max(-180,lng+a-dx),r:Math.min(180,lng+a+dx),
    t:Math.min(90,lat+b+dy),b:Math.max(-90,lat+b-dy)};
}
function visible(area=box){
  if(!area)return false;
  const {l,r,t,b}=viewBounds();
  return l>=area.x-1e-6 && r<=area.x+area.w+1e-6 &&
    t<=area.y+1e-6 && b>=area.y-area.h-1e-6;
}
// Shift spare coverage towards the exposed edge, without changing the
// spacing of samples, number of vertices, or texture pixel density.
function leadFrame(frame){
  if(!box || !nearScale(builtSpan) || tilt!==builtTilt || az!==builtAz || !lab?.plainSurface())return;
  const {l,r,t,b}=viewBounds(), pad=2/S;
  // Anchor the advance to the *previous* edge. Otherwise requests that
  // finish a few frames late can leave a gap when the user reverses.
  const roomX=Math.max(0,frame.w-r+l-2*pad/k);
  const roomY=Math.max(0,frame.h-t+b-2*pad-Math.tan(tilt));
  const shiftX=clamp(lng-box.cx,-roomX,roomX);
  const shiftY=clamp(lat-box.cy,-roomY,roomY);
  let x=box.x+shiftX,y=box.y+shiftY;
  if(l<box.x)x=Math.min(l-pad/k,box.x-.96*roomX);
  if(r>box.x+box.w)x=Math.max(r-frame.w+pad/k,box.x+.96*roomX);
  if(t>box.y)y=Math.max(t+pad,box.y+.96*roomY);
  if(b<box.y-box.h)y=Math.min(b+frame.h-pad-Math.tan(tilt),box.y-.96*roomY);
  frame.x=clamp(clamp(x,r-frame.w+pad/k,l-pad/k),-180,180-frame.w);
  frame.y=clamp(clamp(y,t+pad,b+frame.h-pad),frame.h-90,90);
  if(!atlas||frame.w!==box.w||frame.h!==box.h||fade!==1||second||pendingPaint||
     document.body.dataset.design==="C"||draggingTimeline)return;
  const sx=atlas.width/box.w,sy=atlas.height/box.h;
  const u=Math.round((box.x-frame.x)*sx),v=Math.round((frame.y-box.y)*sy);
  const left=box.x-u/sx,top=box.y+v/sy;
  if(left< -180||left+frame.w>180||top>90||top-frame.h< -90)return;
  frame.x=left;frame.y=top;
  frame.shift={dx:u,dy:v};
}
function fit(list) {
  let x0 = Math.min(...list.map((r) => r.x0)),
    x1 = Math.max(...list.map((r) => r.x1)),
    y0 = Math.min(...list.map((r) => r.y0)),
    y1 = Math.max(...list.map((r) => r.y1));
  let z = Math.max(x1 - x0, (y1 - y0) / 0.42) * 1.16;
  place((x0 + x1) / 2, (y0 + y1) / 2, z, 0, 0.15);
}
on("fit", () => chosen && fit([chosen]));
on("city", () => chosen && place(chosen.x, chosen.y, 8));
on("wide", () => {
  el("territory").value = "";
  regionHistory();
  if (span < 100) place(36, 37, 88, 0, 0.16);
  else place(10, 5, 390, 0, 0);
});
on("home", () => {
  el("territory").value = "";
  regionHistory();
  if (chosen) select(null);
  place(35, 39, 21, 0, 0.48);
});
on("left", () => place(lng, lat, span, az + 0.4, tilt));
on("right", () => place(lng, lat, span, az - 0.4, tilt));
on("view", () => place(lng, lat, span, az, tilt ? 0 : 0.69));
on("comp", () => place(lng, lat, span, 0, tilt));
on("plus", () => place(lng, lat, span / 1.55, az, tilt));
on("minus", () => place(lng, lat, span * 1.55, az, tilt));
function nearScale(z){
  return Math.abs(z-span)<span*1e-9;
}
// Do not start downloads at rest. Once a drag approaches an edge, ask
// for adjacent cells while the current surface still covers the screen.
function anticipate(){
  if(!tiles||!box||!lab?.plainSurface())return;
  const {l,r,t,b}=viewBounds();
  const h=box.h,w=box.w;
  const west=l-box.x<w*.055, east=box.x+w-r<w*.055;
  const north=box.y-t<h*.055,south=b-box.y+h<h*.055;
  const mask=(+west)|(+east<<1)|(+north<<2)|(+south<<3);
  if(!mask||(box.lookahead&mask)===mask)return;
  box.lookahead|=mask;
  const dx=Math.max(.12*w,w-(r-l)),dy=Math.max(.12*h,h-(t-b));
  const ahead={x:box.x-(west?dx:0),y:box.y+(north?dy:0),
    w:w+dx*(west+east),h:h+dy*(north+south)};
  requirements(ahead)?.catch(()=>{}); // Only a required tile may surface an error.
}
// A single speculative frame for rotation or outward zoom. Unlike a view
// scaled up from a screenshot this retains the mesh and samples per degree.
let job,spare,worker,workerTimer,disabled=false,shownCamera;
function cancelGuard(){
  if(job){clearTimeout(workerTimer);job=null;worker?.terminate();worker=null}
  spare?.image.close();
  spare=null;
  shownCamera=null;
}
function canGuard(){
  return !disabled && span>=3 && gl?.stage && tiles && typeof Worker!=="undefined" &&
    typeof OffscreenCanvas!=="undefined" && typeof createImageBitmap==="function" &&
    !chosen && !el("territory").value && !pendingPaint && !draggingTimeline &&
    !second && fade===1 && lab?.plainSurface();
}
function prepareGuard(kind){
  if(job||spare||!canGuard())return;
  const turn=kind==="turn",limit=gl.capabilities.maxTextureSize;
  const area=frameBounds(turn);
  let [w,h]=textureSize(area,S,small,dpr,limit);
  let edge=1;
  if(!turn){
    // Project the real wheel pivot onto each edge. The old texture
    // covers the entire viewport up to this scale. Match (or exceed)
    // native texel and vertex density at the earliest possible handoff.
    const {l,r,t,b}=viewBounds(),[u,v]=anchor;
    edge=clamp(Math.min(
      l<u?(u-box.x)/(u-l):Infinity,r>u?(box.x+box.w-u)/(r-u):Infinity,
      b<v?(v-box.y+box.h)/(v-b):Infinity,t>v?(box.y-v)/(t-v):Infinity
    ),1,1.3);
    const factor=Math.min(1.83,limit*area.w*edge/(w*(r-l)),limit*area.h*edge/(h*(t-b)),
      edge*Math.sqrt((small?5.4e6:8.8e6)*area.w*area.h/(w*h*(r-l)*(t-b))));
    if(factor<edge*1.05||S/edge<=.7||span*edge>=90)return;
    const nx=Math.ceil(area.segments*factor*(r-l)/(area.w*edge));
    const ny=Math.ceil(area.rows*factor*(t-b)/(area.h*edge));
    w=Math.ceil(w*nx/area.segments);h=Math.ceil(h*ny/area.rows);
    area.w*=edge*nx/area.segments;area.h*=edge*ny/area.rows;
    area.segments=nx;area.rows=ny;
    area.x=clamp(clamp(u+((l+r)/2-u)*factor-area.w/2,r-area.w,l),-180,180-area.w);
    area.y=clamp(clamp(v+((t+b)/2-v)*factor+area.h/2,t,b+area.h),area.h-90,90);
  }
  if(area.w>360||area.h>180||Math.max(w,h)>limit||w*h>10e6)return;
  area.cx=lng;area.cy=lat;
  area.rounded=kind==="turn";area.extended=kind==="zoom";
  const token=job={box:area,builtSpan:span*edge,builtTilt:tilt,builtAz:az,idx};
  const style={...mapColors(),box:area,S:S/edge,span:span*edge,borders,highlight};
  function fail(e){
    e?.preventDefault?.();
    if(job!==token)return;
    disabled=true;cancelGuard();
    if(!motionFrame)motionFrame=requestAnimationFrame(showMotion);
  }
  clearTimeout(workerTimer);
  try{
    worker??=new Worker("./src/navigation.js?v=20.11");
    worker.onerror=worker.onmessageerror=fail;
    workerTimer=setTimeout(fail,4000);
    worker.onmessage=({data:image})=>{
      if(!image)return fail();
      if(job!==token){image.close();return}
      clearTimeout(workerTimer);
      workerTimer=setTimeout(()=>{worker?.terminate();worker=null},3000);
      job=null;
      if(!canGuard()||token.idx!==idx){
        image.close();
        if(!visible()&&!motionFrame)motionFrame=requestAnimationFrame(showMotion);
        return;
      }
      spare={...token,image};
      if(!motionFrame)motionFrame=requestAnimationFrame(showMotion);
    };
    Promise.resolve(requirements(area)).then(async()=>{
      if(job!==token)return;
      const group=epochs[idx][3],list=inFrame(group,area);
      const dynasty=ott(idx)?group[0]:null;
      if(dynasty&&!list.includes(dynasty))list.push(dynasty);
      const rows=list.map(({p,c,alternate})=>({shape:shapes.get(p),c,alternate}));
      const gains=(dynasty&&highlight?changes[yearOf(idx)]||[]:[]).map(([id,n,a])=>[id,n,a,shapes.get(book[id].p)]);
      const sources=[imgs[1],imgs[3]];
      if(style.design==="C"&&!style.night)sources.push(paper);
      const images=await Promise.all(sources.map(im=>createImageBitmap(im)));
      if(job!==token){images.forEach(im=>im.close());return}
      worker.postMessage({width:w,height:h,style,rows,changes:gains,land:style.span>90?coarse:fine,
        dynasty:list.indexOf(dynasty),images},images);
    }).catch(fail);
  }catch{fail()}
}
function installGuard(){
  const next=spare;
  spare=null;
  const a=raster(next.image.width,next.image.height);
  const bitmap=a.getContext("bitmaprenderer");
  if(bitmap)bitmap.transferFromImageBitmap(next.image);
  else a.getContext("2d",{alpha:false}).drawImage(next.image,0,0);
  next.image.close();
  if(!returnView)returnView=keepView();
  if(returnView?.atlas!==atlas){texture.dispose();atlas.width=0}
  ({box,builtSpan,builtTilt,builtAz}=next);
  atlas=a;
  texture=new T.CanvasTexture(a);
  texture.anisotropy=2;
  mesh.material.uniforms.older.value=mesh.material.uniforms.newer.value=texture;
  buildMesh();
  el("tileError")?.remove();
  expiry();
}

let anchor=[0,0],lastDrawn;
function cameraState(){return [lng,lat,span,az,tilt]}
function setCamera(state){
  [lng,lat,span,az,tilt]=state;
  scale();
}
// Keep the true input target (including the wheel anchor) separate from
// the last visible camera. While tiles are pending, approach the edge
// without exposing an empty strip. Catch up only if coverage ran out.
function coast(){
  const goal=cameraState();
  const from=shownCamera||lastDrawn||[box.cx,box.cy,builtSpan,builtAz,builtTilt];
  const sample=t=>setCamera(goal.map((v,i)=>lerp(from[i],v,t)));
  const covered=visible();
  if(!covered){
    let lo=0,hi=1;
    for(let i=0;i<10;i++){
      const t=(hi+lo)/2;
      sample(t);
      if(visible())lo=t;else hi=t;
    }
    sample(.16*lo);
  }else{
    const dist=S*(Math.hypot(lng-from[0],lat-from[1])+Math.abs(span-from[2]))+
      W*(Math.abs(az-from[3])+Math.abs(tilt-from[4]));
    if(dist>3){sample(.65);motionFrame=requestAnimationFrame(showMotion)}
    else shownCamera=null;
  }
  if(visible()){
    if(!covered||motionFrame)shownCamera=cameraState();
    draw();
  }
  setCamera(goal);
}
function showMotion(){
  motionFrame=0;
  ++generation; // Late terrain requests must not redraw a reversed gesture.
  const turn=motionKind==="turn",out=motionKind==="zoom"&&span>builtSpan*1.000001;
  if(spare&&!visible()&&visible(spare.box)&&(!spare.box.extended||span>=spare.builtSpan))installGuard();
  const here=visible();
  const back=returnView && nearScale(returnView.builtSpan) &&
    Math.abs(returnView.builtTilt-tilt)<1e-9 && Math.abs(returnView.builtAz-az)<1e-9;
  const origin=back&&Math.abs(returnView.box.cx-lng)*S<.01&&Math.abs(returnView.box.cy-lat)*S<.01;
  const preferBack=origin || (back&&(!nearScale(builtSpan)||Math.abs(builtAz-az)>1e-9));
  if(!((!here||preferBack)&&restoreView())){
    if(!here&&spare){spare.image.close();spare=null}
    if(!here||(turn&&!box.rounded&&Math.abs(az-builtAz)>.015)||(out&&!box.extended)){
      if((turn||out)&&(!here||!returnView||!usableReturn()))prepareGuard(motionKind);
    }
    if((!here&&job)||(shownCamera&&here))coast();
    else if(!here){shownCamera=null;rebuild(true)}
    else {draw();if(!job&&!spare)anticipate()}
  }else{
    cancelGuard();
  }
  settleCamera();
}
function changed(kind) {
  if(kind!==motionKind){dropView();motionKind=kind}
  if((job||spare)&&nearScale(builtSpan)&&Math.abs(builtAz-az)<1e-9&&
      Math.abs(tilt-builtTilt)<1e-9&&visible()&&
      Math.abs(box.cx-lng)*S<.01&&Math.abs(box.cy-lat)*S<.01)cancelGuard();
  if(tiles&&!tiles.fullDEM)tiles.ensureDEM().catch(tileError);
  lng=clamp(lng,-180,180);
  lat=clamp(lat,-78,78);
  scale();
  clearTimeout(refresh);
  if(!motionFrame)motionFrame=requestAnimationFrame(showMotion);
}
function settleCamera(){
  if(!ready)return;
  clearTimeout(refresh);
  if(!pointers.size && !motionFrame){
    expiry();
    if(!nearScale(builtSpan) || builtTilt!==tilt || !visible())
      refresh=setTimeout(()=>{
        if(!nearScale(builtSpan)||builtTilt!==tilt||!visible()){
          if(job&&!visible())return;
          rebuild();
        }
      },180);
  }
}
function zoom(f, x = CX, y = CY) {
  if(!ready)return;
  cancelAnimationFrame(move);
  let [a, b] = delta(x - CX, y - CY),
    old = span;
  anchor=[lng+a,lat+b];
  span = clamp(span * f, 0.002, 390);
  lng += a * (1 - span / old);
  lat += b * (1 - span / old);
  changed("zoom");
}
cv.onwheel = (e) => {
  e.preventDefault();
  zoom(Math.exp(clamp(e.deltaY, -300, 300) * 0.0017), e.clientX, e.clientY);
};
cv.oncontextmenu = (e) => e.preventDefault();
let pointers = new Map(),
  moved = 0,
  dist = () =>
    Math.hypot(
      ...[0, 1].map(
        (i) => [...pointers.values()][0][i] - [...pointers.values()][1][i],
      ),
    );
cv.onpointerdown = (e) => {
  if(!ready)return;
  if(tiles&&!tiles.fullDEM)tiles.ensureDEM().catch(tileError);
  clearTimeout(refresh);
  cancelAnimationFrame(move);
  if(e.buttons===2||e.shiftKey){
    if(motionKind!=="turn"){dropView();motionKind="turn"}
    if(!box.rounded&&!returnView)prepareGuard("turn");
  }
  cv.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  moved = pointers.size > 1 ? 10 : 0;
};
cv.onpointermove = (e) => {
  let a = pointers.get(e.pointerId);
  if (!a || !ready) return;
  if(small&&Math.hypot(e.clientX-a[0],e.clientY-a[1])>2)$("aside").classList.add("fold");
  let x = e.clientX,
    y = e.clientY,
    dx = x - a[0],
    dy = y - a[1],
    d = pointers.size === 2 ? dist() : 0;
  pointers.set(e.pointerId, [x, y]);
  moved += Math.hypot(dx, dy);
  if (d) return zoom(d / Math.max(1, dist()));
  if (e.buttons === 2 || e.shiftKey) {
    az -= dx * 0.007;
    if (gl) tilt = clamp(tilt + dy * 0.005, 0, 1.04);
  } else {
    let [u, v] = delta(dx, dy);
    lng -= u;
    lat -= v;
  }
  changed(e.buttons===2||e.shiftKey?"turn":"pan");
};
cv.onpointercancel = (e) => {pointers.delete(e.pointerId);settleCamera()};
cv.onpointerup = async (e) => {
  pointers.delete(e.pointerId);settleCamera();
  if (moved >= 5 || e.button !== 0 || !ready) return;
  if(tiles&&!tiles.fullDEM){
    try{await tiles.ensureDEM()}catch{tileError();return}
  }
  let x = e.clientX,
    y = e.clientY,
    [u, v] = where(x, y);
  if(pane){
    window.dispatchEvent(new CustomEvent("atlas-point",{detail:[u,v]}));return;
  }
  if (lab?.point(u, v, x, y)) return;
  let r = hit.find(
    ([a, b, w, h]) => Math.abs(x - a) < w && Math.abs(y - b) < h,
  )?.[4];
  if (
    borders &&
    !hit.some(
      ([a, b, w, h, z]) => Math.abs(x - a) < w && Math.abs(y - b) < h && z.star,
    )
  ) {
    let nearby = vicinity(u, v);
    if (nearby.length > 1) return identify(u, v, nearby);
  }
  if (
    !r &&
    borders &&
    highlight &&
    ott(idx) &&
    pick.isPointInPath(lands[0], u, v, "evenodd")
  ) {
    let row = (changes[yearOf(idx)] || []).find(([k]) =>
      pick.isPointInPath(book[k].p, u, v, "evenodd"),
    );
    if (row) {
      stop();
      if (chosen) select(null);
      $("aside").classList.remove("fold");
      let d =
        el("records").querySelectorAll("details")[
          changes[yearOf(idx)].indexOf(row)
        ];
      d.open = true;
      d.scrollIntoView({ block: "nearest" });
      return;
    }
  }
  if (
    ott(idx) &&
    !r &&
    borders &&
    pick.isPointInPath(lands[0], u, v, "evenodd")
  ) {
    if(!zonesReady){
      try{await restoreZones()}catch{tileError();return}
    }
    let k = Object.keys(histories).find((k) =>
      pick.isPointInPath(book[k].p, u, v, "evenodd"),
    );
    if (k && pick.isPointInPath(epochs[idx][3][0].p, u, v, "evenodd")) {
      stop();
      chosen = null;
      detail();
      $("aside").classList.remove("fold");
      el("territory").value = k;
      regionHistory();
      $("aside").scrollTop = 0;
      paint();
      return;
    }
  }
  if (!r && borders) r = displayed(epochs[idx][3], u, v);
  if (r) {
    select(r);
    let area = natural
      .filter((a) => pick.isPointInPath(a.p, u, v, "evenodd"))
      .slice(0, 2);
    el("siteinfo").textContent = area.map((a) => a.n + " · " + a.t).join(" / ");
    return;
  }
  if (borders) return identify(u, v, vicinity(u, v));
  if (chosen) return select(null);
  el("probe").hidden = false;
  el("read").textContent = lab?.english()?"No polity shown here.":"Bu noktada gösterilen bir yönetim yok.";
};
window.onresize = resize;
window.onkeydown = (e) => {
  if(pane||document.getElementById("twin")?.open)return;
  if ($("dialog").open || ["INPUT", "SELECT"].includes(e.target.tagName))
    return;
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target.isContentEditable||e.target.tagName==="TEXTAREA")return;
  if(e.shiftKey&&e.code==="KeyS"&&el("turnYears")){
    e.preventDefault();el("turnYears").click();return;
  }
  if (e.key === "ArrowRight" || e.key === "ArrowLeft")
    jump(idx + (e.key === "ArrowRight" ? 1 : -1));
  if (e.key === "Escape" && chosen) select(null);
};
function tileError(){
  if(el("tileError"))return;
  const retry=document.createElement('button');
  retry.id="tileError";
  retry.textContent=englishBoot?"Terrain unavailable · Retry":"Arazi yüklenemedi · Tekrar dene";
  retry.style.cssText="position:fixed;top:25%;left:20%;z-index:10000";
  retry.onclick=()=>{retry.remove();if(ready)rebuild();else location.reload()};
  document.body.append(retry);
}
async function init() {
  const images = Promise.all(
    IMAGES.map(
      async (src,i) => {
        if(tiles && i<2)return i?tiles.image:null;
        if(tiles && i>=2){
          const decoded=await tiles.local?.[i-2];
          if(decoded||i===2&&tiles.localDEM)return decoded;
        }
        if(tiles && i===2)src='./assets18/local.webp';
        return new Promise((r) => {
          let a = new Image();
          a.onload = () => r(a);
          a.onerror=()=>{el("state").textContent=englishBoot?"Terrain image unavailable. Reload.":"Arazi görseli yüklenemedi. Yenileyin.";};
          a.src = src;
        });
      },
    ),
  );
  resize();
  await globalThis.scheduler?.yield?.();
  const opening=startSurface();
  readWorld();
  await prepare(toIndex(1453));
  incorporate(toIndex(1453));
  idx = toIndex(1453);
  prevIdx = idx;
  imgs=await images;
  heights = [tiles?tiles.dem:makeHeight(imgs[0]), tiles?.localDEM || makeHeight(imgs[2])];
  if(opening){
    try{
      await tiles.need(opening.frame);
      if(tiles.matches?.(frameBounds()))await finishSurface(opening);
    }catch{performance.mark("atlas-stage-fallback")} // requirements() retries failed tiles.
    finally{
      if(!staged){opening.tex.dispose();opening.a.width=0}
    }
  }
  await globalThis.scheduler?.yield?.();
  lab = await research({
    politics,atlasRows,ensureWorld,moreAreas,worldReady:()=>full,images:imgs,dem:heights[1],
    focusTerrain(x,y,z,angle,pitch){
      cancelAnimationFrame(move);
      cancelAnimationFrame(pendingPaint);
      cancelAnimationFrame(motionFrame);motionFrame=0;
      if(small)$("aside").classList.add("fold");
      lng=x;lat=y;span=z;az=angle;tilt=gl?pitch:0;
      rebuild();
    },
    // Reuse the path compiled by the research view across all years with this key.
    boundary(key,rings){
      if(!rings.length)return path(rings);
      if(!cache.has(key))cache.set(key,feature([cityOf(1453),1,rings]));
      delete areaData[key];
      return cache.get(key).p;
    },
    geometry,
    IMAGES,
    EXTRA,
    CITYTEXT,
    ep: originals,
    path,
    paint:requestPaint,
    draw,
    place,
    jump,
    filmJump: (i) => {
      stop();
      update(i);
    },
    stop,
    refreshEvidence:()=>switchPanel(chosen),
    camera: () => [lng, lat, span, az, tilt],
  });
  if(lab.initialCamera){
    const [x,y,z,angle,pitch]=lab.initialCamera;
    lng=clamp(x,-180,180);lat=clamp(y,-78,78);span=clamp(z,.002,390);
    az=angle;tilt=gl?clamp(pitch,0,1.04):0;
    if(small)$("aside").classList.add("fold");
  }
  if(tiles){
    try{
      let pending;
      while((pending=requirements(frameBounds())))await pending;
    }catch{tileError();return}
  }
  await tiles?.firstLayer?.ready();
  await globalThis.scheduler?.yield?.();
  tiles?.activate();
  ready = true;
  el("state").remove();
  await update(lab.initial);
  lab.restore();
  if(pane){
    highlight=false;
    paint(false);
    window.atlasPane={
      view:cameraState,
      identify(x,y){
        const r=displayed(epochs[idx][3],x,y);
        if(!r)return null;
        const name=englishBoot?(r.source||(r.id==="dynasty"?"Ottoman Empire":r.n)):r.n;
        const source=r.id==="dynasty"?"Padişahlar Atlası "+timeMap[yearOf(idx)]:
          r.source?"Cliopatria":idx===last?"Natural Earth 2024":englishBoot?"Atlas compilation":"Atlas derlemesi";
        return name+" · "+source;
      },
      index:()=>idx,
      async date(i){
        chosen=null;
        await update(i);
        if(idx!==i)throw Error("Year unavailable");
      },
      focus(values){
        if(values.every((n,i)=>n===cameraState()[i]))return;
        cancelAnimationFrame(move);cancelAnimationFrame(motionFrame);motionFrame=0;motionKind="";
        [lng,lat,span,az,tilt]=values;
        if(!gl)tilt=0;
        rebuild();
      },
      async print(width,values,vector=false,whole=false){
        const previous=cameraState();
        try{
          clearTimeout(refresh);cancelAnimationFrame(move);cancelAnimationFrame(motionFrame);
          motionFrame=0;motionKind="";
          [lng,lat,span]=values;
          az=tilt=0;paperSize=[width,840];resize();
          let wait;
          while((wait=requirements(frameBounds())))await wait;
          rebuild();draw();
          if(flat.width!==width*2 || (gl && (flat.getContext("webgl2").isContextLost()||flat.getContext("webgl2").drawingBufferWidth!==flat.width)))throw Error("GPU");
          const image=raster(flat.width,flat.height),g=image.getContext("2d");
          g.drawImage(flat,0,0);g.drawImage(cv,0,0);
          const data=vector?{
            year:stamp(idx),land:span>90?coarse:fine,
            labels:hit.filter(row=>row[5]).map(([u,v,,,r,text,size,big])=>({u:u*dpr,v:v*dpr,text,size:size*dpr,big})),
            rows:(whole?epochs[idx][3].slice().reverse():inFrame(epochs[idx][3],box)).map(r=>({
              id:r.id,name:englishBoot?(r.source||(r.id==="dynasty"?"Ottoman Empire":r.n)):r.n,
              city:r.city,x:r.x,y:r.y,major:!!r.star,shape:shapes.get(r.p),color:mapColors().tint[r.c],
              source:r.id==="dynasty"?"Padişahlar Atlası":r.source?"Cliopatria":idx===last?"Natural Earth":"Atlas compilation",
              from:r.from??null,to:r.to??null,record:r.source||r.id
            }))
          }:null;
          return {data,image,pxLon:k*S*dpr,pxLat:S*dpr,km:111.32*Math.cos(lat*Math.PI/180)/(k*S*dpr),
            model:ott(idx)?timeMap[yearOf(idx)]:null,modern:idx===last};
        }finally{
          paperSize=null;[lng,lat,span,az,tilt]=previous;resize();
        }
      }
    };
    return;
  }
  if("serviceWorker" in navigator && isSecureContext){
    requestAnimationFrame(()=>requestAnimationFrame(async()=>{
      if(window.requestIdleCallback)await new Promise(resolve=>requestIdleCallback(resolve,{timeout:1200}));
      try{
        await navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"});
        const reg=await navigator.serviceWorker.ready;
        reg.active?.postMessage({type:"seed",files:performance.getEntriesByType("resource").map(r=>r.name)});
      }catch{} // Private browsing or disabled storage: the regular network path still works.
    }));
  }
}
on("dataExport", () => {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(antique)], { type: "application/json" }),
  );
  a.download = "Ourednik_Anadolu_katmanlari.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});
const refs = [
  ["UNESCO · Hattuşa", "https://whc.unesco.org/en/list/377/"],
  ["Gordion", "https://whc.unesco.org/en/list/1669/"],
  ["Sardes", "https://whc.unesco.org/en/list/1731/"],
  ["Ani", "https://whc.unesco.org/en/list/1518/"],
  ["The Met · Hititler", "https://www.metmuseum.org/de/essays/the-hittites"],
  ["Urartu", "https://www.metmuseum.org/it/essays/urartu"],
  ["Antik Anadolu", "https://www.metmuseum.org/ru/toah/ht/04/waa.html"],
  ["Orta Çağ", "https://www.metmuseum.org/ru/toah/ht/07/waa"],
  [
    "Iranica · Medler ve Kızılırmak",
    "https://www.iranicaonline.org/articles/cyaxares-gk/",
  ],
  ...[
    "Hittite_Kingdom.png",
    "1stMithritadicwar89BC.svg",
    "Map_Byzantine_Empire_1025-ar.svg",
    "Anatolia_1097.svg",
    "The_Ottoman_Empire_1451-1481.jpg",
  ].map((f, i) => [
    ["Hitit haritası", "MÖ 89", "1025", "1097", "1451–1481"][i],
    "https://commons.wikimedia.org/wiki/File:" + f,
  ]),
  ...[
    "bizans",
    "selcuklular",
    "bahriye",
    "osmanlilar",
    "dulkadirogullari",
    "artvin",
  ].map((t, i) => [
    "TDV · " +
      [
        "Bizans",
        "Selçuklular",
        "Bahriye",
        "Osmanlılar",
        "Dulkadiroğulları",
        "Artvin",
      ][i],
    "https://islamansiklopedisi.org.tr/" + t,
  ]),
  ["ATAM · Hatay", "https://atam.gov.tr/hatayin-anavatana-katilisi/"],
];
refs.push(
  ...[
    "Achaemenid_Empire_500_BC.png",
    "Byzantium_Location_550_690_1025.svg",
    "MongolEmpireDivisions1300.png",
    "Ottoman_Empire_in_1878.png",
    "Anatolia1200.png",
    "Anatolia1300.png",
  ].map((n, i) => [
    [
      "Persler",
      "Doğu Roma",
      "Moğol hanlıkları",
      "Osmanlı 1878",
      "Anadolu 1200",
      "Anadolu 1300",
    ][i],
    "https://commons.wikimedia.org/wiki/File:" + n,
  ]),
  ["Artuklular", "https://islamansiklopedisi.org.tr/artuklular"],
  ["Tizfon", "https://www.metmuseum.org/essays/ctesiphon"],
);
for (let [n, url] of refs) {
  let a = document.createElement("a");
  a.href = url;
  a.textContent = n;
  el("refs").append(a, " · ");
}
for (let a of document.links) {
  a.target = "_blank";
  a.rel = "noreferrer";
}
init();
