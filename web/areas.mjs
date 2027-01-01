import C from "clipper-lib";
import {unzipSync,zipSync,strToU8,strFromU8} from "fflate";
// EPSG:6933 WGS84 ellipsoidal Lambert cylindrical equal area, 30° standard parallel.
const rad=Math.PI/180,a=6378137,f=1/298.257223563,e=Math.sqrt(f*(2-f)),k=Math.cos(30*rad)/Math.sqrt(1-e*e/4);
function north(lat){
 const s=Math.sin(lat*rad);
 return a*(1-e*e)*(s/(1-e*e*s*s)+Math.atanh(e*s)/e)/(2*k);
}
function inverse({X,Y}){
 let l=-86,h=86;
 for(let i=0;i<38;i++){let m=(l+h)/2;if(north(m)<Y)l=m;else h=m}
 return [X/(a*k*rad),(l+h)/2];
}
function paths(geoms){
 const result=[];
 for(const g of geoms){
  if(!g||!["Polygon","MultiPolygon"].includes(g.type))throw Error("Geometry");
  for(const polygon of g.type==="Polygon"?[g.coordinates]:g.coordinates)
   polygon.forEach((ring,i)=>{
    const r=ring.map(([x,y],j)=>{
      if(!Number.isFinite(x+y)||Math.abs(x)>180||Math.abs(y)>86||(j&&Math.abs(x-ring[j-1][0])>180))throw Error("Extent");
      return {X:Math.round(a*k*x*rad),Y:Math.round(north(y))};
    });
    if(C.Clipper.Orientation(r)!==(i===0))r.reverse();
    result.push(r);
   });
 }
 return result;
}
function overlay(subject,clip=[],op="ctUnion"){
 const engine=new C.Clipper(clip.length?C.Clipper.ioStrictlySimple:0),tree=new C.PolyTree();
 engine.AddPaths(subject,C.PolyType.ptSubject,true);
 if(clip.length)engine.AddPaths(clip,C.PolyType.ptClip,true);
 if(!engine.Execute(C.ClipType[op],tree,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero))throw Error("Overlay");
 const rings=C.Clipper.PolyTreeToPaths(tree);
 return {tree,rings,area:Math.abs(C.Clipper.Area?C.JS.AreaOfPolygons(rings,1):0)/1e6};
}
export function compare(sources){
 const [a,b]=sources.map(gs=>overlay(paths(gs)));
 if(!a.area||!b.area)throw Error("Missing");
 const both=overlay(a.rings,b.rings,"ctIntersection"),gain=overlay(b.rings,a.rings,"ctDifference"),loss=overlay(a.rings,b.rings,"ctDifference");
 if(Math.max(Math.abs(a.area-both.area-loss.area),Math.abs(b.area-both.area-gain.area))>2)throw Error("Balance");
 return [a,b,both,gain,loss];
}
const kinds=["A","B","shared","B_only","A_only"];
function geo(result,props){
 const features=[];
 result.slice(2).forEach(({polygons,area},j)=>{
  const coords=polygons.map(p=>[p.outer,...p.holes].map(r=>{const xy=r.map(inverse);return [...xy,xy[0]]}));
  if(coords.length)features.push({type:"Feature",properties:{...props,change:kinds[j+2],km2:area},geometry:{type:"MultiPolygon",coordinates:coords}});
 });
 return {type:"FeatureCollection",features};
}
function save(bytes,name){
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([bytes]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
export function openAreas(years,t){
 const d=document.createElement("dialog");
 d.id="areas";d.style.cssText="width:min(620px,95vw);max-height:92dvh;overflow:auto;padding:20px;background:#faf9f5;color:#283735;border:0;border-radius:12px;margin:auto;font:15px/1.45 system-ui";
 d.innerHTML=`<button style="float:right" id="dismissArea">×</button><h2 style="margin:0 0 10px">${t("Area change","Alan değişimi")}</h2>
 <b>A · ${years[0]}　→　B · ${years[1]}</b><p>WGS 84 · EPSG:6933 · km²</p>
 <select id="sourceArea"><option>Padişahlar Atlası · 1299–1922</option><option>Cliopatria ZIP</option></select>
 <div id="cli" hidden><p>${t("Select the original cliopatria.geojson ZIP. Desktop recommended.","cliopatria.geojson arşivini seçin. Masaüstü önerilir.")}</p><input type="file" accept=".zip"><select id="polityArea" style="max-width:100%"></select></div>
 <button id="runArea">${t("Calculate","Hesapla")}</button>
 <div role="status" style="margin:12px 0"></div><div id="resultArea"></div>
 <p>${t("PA and Cliopatria differ in coverage. Modelled extents only. Differences cannot prove conquest. Gaps and conflicting dates affect estimates. A and B follow selection order.","PA ve Cliopatria kapsamları farklıdır. Model alanları yaklaşık değerlerdir. Farklar tek başına fetih kanıtı değildir. Veri eksikleri ve tartışmalı tarihler sonucu etkiler. Yön, seçim sırasını izler.")}</p>
 <button id="rawArea">${t("PA source ZIP","PA kaynak ZIP")}</button></div>`;
 document.body.append(d);d.showModal();
 const $=q=>d.querySelector(q),status=$('[role=status]'),out=$("#resultArea"),source=$("#sourceArea"),names=$("#polityArea");
 const clear=()=>{status.textContent="";out.replaceChildren()};
 let index=null;
 $("#dismissArea").onclick=()=>d.close();d.onclose=()=>{index=null;d.remove()};
 const pa=async()=>{const r=await fetch(new URL("src/pa-source.zip",document.baseURI));if(!r.ok)throw Error("PA");return new Uint8Array(await r.arrayBuffer())};
 $("#rawArea").onclick=async()=>save(await pa(),"PA-source.zip");
 source.onchange=()=>{clear();$("#cli").hidden=!source.selectedIndex};names.onchange=clear;
 $("input").onchange=async ev=>{
   clear();names.replaceChildren();index=null;
   try{
     const file=ev.target.files[0];if(file.size>65000000)throw Error();
     status.textContent=t("Reading…","Okunuyor…");
     const data=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>f.name==="cliopatria.geojson"&&f.originalSize<200000000})["cliopatria.geojson"];
     const found=new Map();
     for(const line of strFromU8(data).split("\n")){
       if(!line.startsWith('{ "type": "Feature"'))continue;
       const p=JSON.parse(line.replace(/,\s*$/,"")).properties;
       if(p.Type!=="POLITY")continue;
       years.forEach((y,i)=>{
        if(y<p.FromYear||y>p.ToYear)return;
        const id=p.Name+" · "+(p.Wikidata||p.SeshatID||"");
        if(!found.has(id))found.set(id,[[],[]]);
        found.get(id)[i].push(line);
       });
     }
     index=found;
     for(const id of [...found.keys()].sort())if(found.get(id).every(a=>a.length===1))names.add(new Option(id,id));
     if(!names.length)throw Error();
     status.textContent=names.length+t(" unique matches"," tekil eşleşme");
   }catch{status.textContent=t("Archive unavailable or no unique match","Arşiv okunamadı veya tekil eşleşme yok")}
 };
 $("#runArea").onclick=async()=>{
  clear();const isCli=source.selectedIndex;
  if(years.some(y=>y===2026||(!isCli&&(y<1299||y>1922)))){status.textContent=t("Outside coverage","Kaynak kapsamı dışında");return}
  try{
   const props={year_a:years[0],year_b:years[1],source:isCli?"Cliopatria":"Padişahlar Atlası",name:isCli?names.value:"Ottoman Empire"};
   let inputs;
   if(isCli){
    inputs=index.get(names.value).map(([l],i)=>{const r=JSON.parse(l.replace(/,\s*$/,""));props["interval_"+i]=r.properties.FromYear+"–"+r.properties.ToYear;return [r.geometry]});
   }else{
    const {zones,changes}=JSON.parse(strFromU8(unzipSync(await pa())["analysis.json"]));
    if(source.selectedIndex!==isCli)return;
    inputs=years.map((y,i)=>{
     const ids=new Set();
     for(const [year,id,op] of changes)if(year<=y){props["interval_"+i]=year;if(op==="gain")ids.add(id);else ids.delete(id)}
     return [...ids].map(id=>zones[id]);
    });
   }
   const worker=new Worker(new URL("areas.js?v=20.12",import.meta.url),{type:"module"});status.textContent=t("Computing…","Hesaplanıyor…");
   const result=await new Promise((resolve,reject)=>{worker.onmessage=e=>e.data?resolve(e.data):reject(Error("Geometry"));worker.onerror=reject;worker.postMessage(inputs)}).finally(()=>worker.terminate());if(!d.open||isCli!==source.selectedIndex)return;
   const area=result.map(r=>r.area);
   if(isCli&&names.value!==props.name)return;status.textContent=props.name+" · "+props.interval_0+" → "+props.interval_1;
   const labels=["A","B",t("Shared","Ortak"),t("Gain · B only","Kazanım · yalnız B"),t("Loss · A only","Kayıp · yalnız A"),"Net B − A"];
   const colors=["#30856a","#d98126","#8456ae"];
   const canvas=document.createElement("canvas");canvas.width=980;canvas.height=440;canvas.style.cssText="width:100%;background:#e9e3d5";
   const ctx=canvas.getContext("2d");
   let x=Infinity,y=Infinity,X=-Infinity,Y=-Infinity;
   for(const r of result.slice(2))for(const ring of r.rings)for(const p of ring){x=Math.min(x,p.X);X=Math.max(X,p.X);y=Math.min(y,p.Y);Y=Math.max(Y,p.Y)}
   const k=Math.min(950/(X-x),410/(Y-y));
   result.slice(2).forEach(({rings},i)=>{ctx.fillStyle=colors[i];ctx.beginPath();for(const ring of rings){ring.forEach((p,j)=>ctx[j?"lineTo":"moveTo"](490+(p.X-(X+x)/2)*k,220-(p.Y-(Y+y)/2)*k));ctx.closePath()}ctx.fill("evenodd")});
   out.append(canvas);
   area.push(area[1]-area[0]);
   area.forEach((v,i)=>{const row=document.createElement("div");row.style.cssText="border-inline-start:6px solid "+(colors[i-2]||"transparent")+";padding-left:8px";row.textContent=labels[i]+"  "+v.toLocaleString(t("en","tr"),{maximumFractionDigits:1})+" km²";out.append(row)});
   const button=document.createElement("button");button.textContent="GeoJSON + CSV ↓";out.append(button);
   button.onclick=()=>save(zipSync({"changes.geojson":strToU8(JSON.stringify(geo(result,props))),"areas.csv":strToU8("category,km2\n"+area.map((v,i)=>(kinds[i]||"net")+","+v.toFixed(6)).join("\n")),"metadata.json":strToU8(JSON.stringify({...props,projection:"EPSG:6933",precision_m:1,doi:isCli?"10.1038/s41597-025-04516-9":"10.5281/zenodo.24258905",license:"CC BY 4.0",warning:"Model differences only. Not evidence of conquest."}))}),"areas-"+years.join("-")+".zip");
  }catch(e){console.error(e);status.textContent=t("No comparable geometry or outside projection limits","Karşılaştırılabilir geometri yok veya projeksiyon sınırı aşıldı")}
 };
}
if(typeof document==="undefined"&&typeof self!=="undefined")self.onmessage=e=>{
 try{self.postMessage(compare(e.data).map(({tree,rings,area},i)=>({rings,area,polygons:i>1?Array.from(C.JS.PolyTreeToExPolygons(tree),p=>({outer:p.outer,holes:p.holes})):[]})))}
 catch{self.postMessage(null)}
};
