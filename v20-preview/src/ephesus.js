// Stock et al. doi:10.1002/esp.3914. Positive depth below present mean sea level.
// Upper bound of unit 8b is inferred from paired depths in Table I.
const logs=[
 [276,[.46,.88,1.46,1.86,2.96,3.36,4.22,5.56,11.26,12.46],
 [1,2,3,4,1,5,4,3,5],"a"],
 [244,[.74,2.28,3.35,4.15,6.29,8.97,9.03,11.04,11.74],
 [2,3,4,4,6,7,6,1],"b"]
];
const names=[
 [],["Sandy silt","Kumlu silt"],["Peat","Turba"],["Dark silt","Koyu silt"],
 ["Silt","Silt"],["Clayey silt","Killi silt"],["Sand","Kum"],["Rock fragments","Taş parçaları"]
];
const colors=["","#d6b68a","#885f49","#759794","#a8cebd","#82adc7","#ffdb91","#e6a5ab"];
// core, depth, earliest, latest, laboratory identifier
const dates=[
 [276,2.32,1276,1391,"Lyon-9957"],[276,4.08,558,649,"Lyon-9959"],
 [276,5.06,-104,57,"Lyon-9960"],[276,7.31,-111,83,"UGAMS 17652"],
 [276,11.31,-43,62,"UGAMS 17352"],[276,12.35,-162,47,"Lyon-9962"],
 [244,2.11,1279,1396,"UGAMS 8222"],[244,4.51,256,402,"UGAMS 8223"],
 [244,6.50,-334,-53,"UGAMS 8224"],[244,9.33,-792,-545,"UGAMS 8225"]
];
export function evidence(t,fmt,link){
 const el=document.createElement("section");
 el.id="ephLogs";
 document.getElementById("geo8").after(el);
 let open=new URLSearchParams(location.search).get("logs")==="1",selected=7,year;
 const pick=new URLSearchParams(location.search).get("sample");
 if(pick!==null&&dates[+pick]&&Number.isInteger(+pick))selected=+pick;
 const m=x=>x.toFixed(2).replace(".",t(".",","));
 const depth=z=>22+17*z;
 const period=(a,b)=>fmt(a)+" – "+fmt(b);
 function csv(){
  const rows=["core,depth_below_sea_m,cal_start_signed,cal_end_signed,lab,doi",...dates.map(row=>row.join(",")+",10.1002/esp.3914")];
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([rows.join("\n")],{type:"text/csv"}));
  a.download="ephesus-14C.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }
 function render(y){
  year=y;
  if(!open){el.replaceChildren();return}
  let svg='<svg viewBox="0 0 248 242" width="100%" style="display:block;font:11px system-ui" fill="#dae6e9" role="img" aria-label="'+t("Basin and canal lithology","Havza ve kanal tabakaları")+'">';
  for(let z=0;z<=12;z+=2)svg+='<text x="1" y="'+(depth(z)+4)+'">'+z+' m</text><path d="M30 '+depth(z)+'h210" stroke="#57707b" stroke-dasharray="3 3"/>';
  for(let [i,[id,bounds,units,suffix]] of logs.entries()){
   const x=i?148:40;
   svg+='<text x="'+x+'" y="13">Eph '+id+'</text>';
   units.forEach((u,j)=>{
    const top=depth(bounds[j]),h=depth(bounds[j+1])-top;
    svg+='<rect x="'+x+'" y="'+top+'" width="61" height="'+h+'" fill="'+colors[u]+'"><title>'+t(...names[u])+' · '+m(bounds[j])+'–'+m(bounds[j+1])+' m</title></rect>';
    if(h>12)svg+='<text fill="#102733" x="'+(x+4)+'" y="'+(top+h/2+4)+'">'+(units.length-j)+suffix+'</text>';
   });
   dates.forEach(([code,z,a,b],j)=>{
    if(code===id)svg+='<circle data-age="'+j+'" cx="'+(x+53)+'" cy="'+depth(z)+'" r="'+(j===selected?5:3.6)+'" fill="'+(a<=year&&year<=b?"#ffe352":"#fff")+'" stroke="'+(selected===j?"#ed6041":"#163745")+'" stroke-width="2"/>';
   });
  }
  const [id,z,a,b,lab]=dates[selected],log=logs.find(r=>r[0]===id);
  const j=log[1].findIndex(v=>v>z)-1;
  el.innerHTML='<div style="font:12px/1.45 system-ui;padding:8px 0;border-bottom:1px solid #53737b"><b style="color:#8be8dc">'+t("Basin and canal","Havza ve kanal")+'</b> · '+fmt(year)+
    '<div>'+t("Depth below present mean sea level","Güncel ortalama deniz seviyesinin altı")+'</div>'+svg+'</svg>'+
    '<small>'+t("Yellow dots include the selected year. Red ring marks the selected sample.","Sarı noktaların yaş aralığı seçili yılı içerir. Kırmızı halka seçili örnektir.")+'</small>'+
    '<select id="sample16" style="width:100%;margin:6px 0" aria-label="'+t("Sample","Örnek")+'">'+dates.map(([c,d,start,end],i)=>'<option value="'+i+'" '+(i===selected?"selected":"")+'>Eph '+c+' · '+m(d)+' m · '+period(start,end)+'</option>').join("")+'</select>'+
    '<div style="color:#ffdb91">'+lab+' · '+t(...names[log[2][j]])+' · '+period(a,b)+' (2σ)</div>'+
    '<p>'+t("Eph 244 falls in the model canal. Eph 276 lies about 90 m from the nearest water pixel in the 200 CE model displayed at 395 CE. Sample ages do not date the shoreline.","MS 395’te gösterilen MS 200 modelinde Eph 244 kanala denk geliyor. Eph 276 en yakın su hücresinden yaklaşık 90 m uzakta. Örnek yaşı kıyının tarihini vermez.")+'</p>'+
    '<div class="row"><button data-center="1">'+t("See both cores","İki sondajı gör")+'</button><button data-csv="1">CSV ↓</button></div>'+
    link("Stock et al. · I / 4","https://doi.org/10.1002/esp.3914")+
    '<details><summary style="cursor:pointer;color:#8be8dc;padding:7px 0">'+t("Layers and geophysics","Tabakalar ve jeofizik")+'</summary>'+
    logs.map(([code,edges,units,suffix])=>'<b>Eph '+code+'</b>'+units.map((u,j)=>'<div><span style="color:'+colors[u]+'">■</span> '+(units.length-j)+suffix+' · '+m(edges[j])+'–'+m(edges[j+1])+' m · '+t(...names[u])+'</div>').join("")).join("")+
    '<p>'+t("Eph 420a, depths below ground. Fluvial sand down to 4.84 m overlies marine deposits down to weathered rock at 12.89 m.","Eph 420a’da yüzeyden 4,84 m derinliğe kadar akarsu kumları, altında 12,89 m’ye kadar denizel çökeller ve tabanda ayrışmış kaya bulunur.")+'</p>'+
    '<p>'+t("West of the Olympieion, Eph 419 records 2 m of sand versus 0.40 m east of a linear anomaly. Its interpretation as a mole is uncertain. Eph 414 supports a former river branch north of the canal.","Olympieion batısındaki çizgisel anomalinin batısında Eph 419’da 2 m, doğusunda 0,40 m kum saptandı. Yapının mendirek olduğu kesinleşmedi. Eph 414, kanal kuzeyinde eski bir akarsu koluna işaret ediyor.")+'</p>'+
    link("ÖAI 2015 · 30–31","https://www.oeaw.ac.at/fileadmin/Institute/OEAI/PDF/Kommunikation/Jahresberichte/OeAI_Jahresbericht_2015.pdf#page=30")+'</details></div>';
 }
 el.onchange=e=>{if(e.target.id==="sample16"){selected=+e.target.value;render(year);el.querySelector("select").focus({preventScroll:true})}};
 el.onclick=e=>{
  if(e.target.dataset.csv)csv();
  if(e.target.dataset.age!=null){selected=+e.target.dataset.age;render(year)}
  if(e.target.dataset.center)document.querySelector("[data-logfocus]").click();
 };
 return {render,get sample(){return selected},get open(){return open},set(v){open=v}};
}
